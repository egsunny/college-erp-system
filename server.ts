import express from 'express';
import path from 'path';
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { createPublicKey, randomBytes, verify, type JsonWebKey } from 'crypto';
import { DatabaseSync } from 'node:sqlite';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

const defaultStudent = {
  name: 'New Student',
  rollNo: '',
  branch: 'CSE',
  semester: '4th',
  academicYear: '2025-2026',
  email: '',
  phone: '',
  dob: '',
  gender: '',
  bloodGroup: '',
  address: '',
  guardianName: '',
  guardianPhone: '',
  advisorName: '',
  advisorEmail: '',
  photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=400&auto=format&fit=crop',
  attendancePercentage: 92,
  cgpa: 8.5,
  totalCredits: 88,
  feeStatus: 'Paid',
  pendingFeeAmount: 0,
  batch: '2023-2027',
};

type StudentProfile = typeof defaultStudent;
const studentStoreDirectory = path.join(process.cwd(), 'data');
const legacyStudentStorePath = path.join(studentStoreDirectory, 'students.json');
if (!existsSync(studentStoreDirectory)) mkdirSync(studentStoreDirectory, { recursive: true });
const database = new DatabaseSync(path.join(studentStoreDirectory, 'erp.db'));

database.exec(`
  CREATE TABLE IF NOT EXISTS students (
    appid_subject TEXT UNIQUE,
    email TEXT UNIQUE,
    profile_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

type StudentRow = { appid_subject: string | null; email: string | null; profile_json: string };

const findStudentBySubject = database.prepare('SELECT appid_subject, email, profile_json FROM students WHERE appid_subject = ?');
const findStudentByEmail = database.prepare('SELECT appid_subject, email, profile_json FROM students WHERE email = ?');
const listStudents = database.prepare('SELECT appid_subject, email, profile_json FROM students ORDER BY updated_at DESC');
const insertStudent = database.prepare('INSERT INTO students (appid_subject, email, profile_json) VALUES (?, ?, ?)');
const updateStudentRecord = database.prepare('UPDATE students SET appid_subject = ?, email = ?, profile_json = ?, updated_at = CURRENT_TIMESTAMP WHERE appid_subject = ?');
const bindStudentToSubject = database.prepare('UPDATE students SET appid_subject = ?, email = ?, profile_json = ?, updated_at = CURRENT_TIMESTAMP WHERE email = ?');
const upsertStudentByEmail = database.prepare(`
  INSERT INTO students (appid_subject, email, profile_json) VALUES (NULL, ?, ?)
  ON CONFLICT(email) DO UPDATE SET profile_json = excluded.profile_json, updated_at = CURRENT_TIMESTAMP
`);
const updateStudentByEmail = database.prepare(`
  UPDATE students SET email = ?, profile_json = ?, updated_at = CURRENT_TIMESTAMP WHERE email = ?
`);
const deleteStudentByEmail = database.prepare('DELETE FROM students WHERE email = ?');

function profileFromRow(row: StudentRow): StudentProfile {
  return { ...defaultStudent, ...JSON.parse(row.profile_json) } as StudentProfile;
}

function migrateLegacyStudentRecords() {
  if (!existsSync(legacyStudentStorePath)) return;
  try {
    const legacyStudents = JSON.parse(readFileSync(legacyStudentStorePath, 'utf8')) as Record<string, StudentProfile>;
    for (const [subject, profile] of Object.entries(legacyStudents)) {
      if (!findStudentBySubject.get(subject)) {
        insertStudent.run(subject, profile.email || null, JSON.stringify({ ...defaultStudent, ...profile }));
      }
    }
  } catch {
    // A corrupted legacy file should not prevent the ERP server from starting.
  }
}
migrateLegacyStudentRecords();

function studentForSubject(subject: string, email: string): StudentProfile | undefined {
  const existing = findStudentBySubject.get(subject) as StudentRow | undefined;
  if (existing) return profileFromRow(existing);

  // Admin can preload official records by email; the first App ID login binds that record to its immutable subject.
  const preloaded = email ? findStudentByEmail.get(email) as StudentRow | undefined : undefined;
  if (preloaded) {
    const profile = profileFromRow(preloaded);
    bindStudentToSubject.run(subject, email, JSON.stringify(profile), email);
    return profile;
  }

  // Do not create a profile from an unknown login. Only records entered by an
  // administrator are allowed into the student portal.
  return undefined;
}

function saveStudent(subject: string, student: StudentProfile) {
  updateStudentRecord.run(subject, student.email || null, JSON.stringify(student), subject);
}

const appIdConfig = {
  tenantId: process.env.IBM_APP_ID_TENANT_ID || '',
  clientId: process.env.IBM_APP_ID_CLIENT_ID || '',
  secret: process.env.IBM_APP_ID_SECRET || '',
  oauthServerUrl: (process.env.IBM_APP_ID_OAUTH_SERVER_URL || '').replace(/\/$/, ''),
};
const adminPassword = process.env.ERP_ADMIN_PASSWORD || '';

type OidcMetadata = {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
};

type PendingLogin = { state: string; nonce: string; expiresAt: number };
type AppSession = { student: StudentProfile; loginTime: string; subject: string };
const pendingLogins = new Map<string, PendingLogin>();
const sessions = new Map<string, AppSession>();
const adminSessions = new Set<string>();
let discoveryCache: OidcMetadata | undefined;

const cookieValue = (req: express.Request, name: string) =>
  req.headers.cookie?.split(';').map((value) => value.trim()).find((value) => value.startsWith(`${name}=`))?.slice(name.length + 1);
const randomValue = () => randomBytes(32).toString('base64url');
const redirectUri = (req: express.Request) =>
  process.env.IBM_APP_ID_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/callback`;
const configured = () => {
  const values = [appIdConfig.clientId, appIdConfig.secret, appIdConfig.oauthServerUrl];
  return values.every((value) => value && !/your-app-id|your-tenant|your-client/i.test(value));
};
const requireAuthentication: express.RequestHandler = (req, res, next) => {
  if (!sessions.has(cookieValue(req, 'erp_session') || '')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
};
const requireAdmin: express.RequestHandler = (req, res, next) => {
  if (!adminSessions.has(cookieValue(req, 'erp_admin') || '')) {
    return res.status(401).json({ error: 'Administrator authentication required.' });
  }
  next();
};

async function getDiscovery(): Promise<OidcMetadata> {
  if (!configured()) throw new Error('IBM Cloud App ID environment variables are not configured.');
  if (!discoveryCache) {
    const response = await fetch(`${appIdConfig.oauthServerUrl}/.well-known/openid-configuration`);
    if (!response.ok) throw new Error('Unable to load IBM Cloud App ID discovery document.');
    discoveryCache = await response.json() as OidcMetadata;
  }
  return discoveryCache;
}

const decodeJwtPart = (value: string) => JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));

async function validateIdToken(idToken: string, metadata: OidcMetadata, nonce: string) {
  const [encodedHeader, encodedPayload, encodedSignature] = idToken.split('.');
  if (!encodedHeader || !encodedPayload || !encodedSignature) throw new Error('Malformed ID token.');
  const header = decodeJwtPart(encodedHeader) as { alg?: string; kid?: string };
  const claims = decodeJwtPart(encodedPayload) as Record<string, unknown>;
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Unsupported ID token signing algorithm.');
  const jwksResponse = await fetch(metadata.jwks_uri);
  if (!jwksResponse.ok) throw new Error('Unable to load IBM Cloud App ID signing keys.');
  const jwks = await jwksResponse.json() as { keys: Array<JsonWebKey & { kid?: string }> };
  const key = jwks.keys.find((candidate) => candidate.kid === header.kid);
  if (!key || !verify('RSA-SHA256', Buffer.from(`${encodedHeader}.${encodedPayload}`), createPublicKey({ key, format: 'jwk' }), Buffer.from(encodedSignature, 'base64url'))) {
    throw new Error('Invalid ID token signature.');
  }
  const audience = claims.aud;
  if (claims.iss !== metadata.issuer || !(audience === appIdConfig.clientId || (Array.isArray(audience) && audience.includes(appIdConfig.clientId))) || claims.nonce !== nonce || typeof claims.exp !== 'number' || claims.exp * 1000 < Date.now()) {
    throw new Error('ID token claims could not be validated.');
  }
  return claims;
}

// --- API ENDPOINTS ---

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'College ERP System with IBM Cloud App ID' });
});

// Auth Endpoints
app.get('/api/auth/session', (req, res) => {
  const session = sessions.get(cookieValue(req, 'erp_session') || '');
  if (!session) return res.json({ isAuthenticated: false });
  res.json({ isAuthenticated: true, student: session.student, authProvider: 'IBM Cloud App ID', loginTime: session.loginTime });
});

app.get('/api/auth/login', async (req, res) => {
  try {
    const metadata = await getDiscovery();
    const state = randomValue();
    const nonce = randomValue();
    const pendingId = randomValue();
    pendingLogins.set(pendingId, { state, nonce, expiresAt: Date.now() + 10 * 60 * 1000 });
    res.cookie('erp_auth', pendingId, { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: 10 * 60 * 1000, path: '/' });
    const authorizationUrl = new URL(metadata.authorization_endpoint);
    authorizationUrl.search = new URLSearchParams({
      client_id: appIdConfig.clientId,
      response_type: 'code',
      redirect_uri: redirectUri(req),
      scope: 'openid profile email',
      state,
      nonce,
    }).toString();
    res.redirect(authorizationUrl.toString());
  } catch (error) {
    res.status(503).json({ error: error instanceof Error ? error.message : 'Unable to start App ID login.' });
  }
});

app.get('/api/auth/callback', async (req, res) => {
  const pendingId = cookieValue(req, 'erp_auth');
  const pending = pendingId ? pendingLogins.get(pendingId) : undefined;
  pendingId && pendingLogins.delete(pendingId);
  if (!pending || pending.expiresAt < Date.now() || typeof req.query.state !== 'string' || req.query.state !== pending.state || typeof req.query.code !== 'string') {
    return res.redirect('/?auth_error=invalid_login_state');
  }
  try {
    const metadata = await getDiscovery();
    const tokenResponse = await fetch(metadata.token_endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${appIdConfig.clientId}:${appIdConfig.secret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ grant_type: 'authorization_code', code: req.query.code, redirect_uri: redirectUri(req) }),
    });
    const tokens = await tokenResponse.json() as { id_token?: string };
    if (!tokenResponse.ok || !tokens.id_token) throw new Error('IBM Cloud App ID did not return an ID token.');
    const claims = await validateIdToken(tokens.id_token, metadata, pending.nonce);
    const subject = typeof claims.sub === 'string' ? claims.sub : '';
    if (!subject) throw new Error('IBM Cloud App ID did not return a user identifier.');
    const email = typeof claims.email === 'string' ? claims.email.toLowerCase() : '';
    const student = studentForSubject(subject, email);
    if (!student) return res.redirect('/?auth_error=student_not_found');
    const sessionId = randomValue();
    sessions.set(sessionId, { student, subject, loginTime: new Date().toISOString() });
    res.cookie('erp_session', sessionId, { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: 8 * 60 * 60 * 1000, path: '/' });
    res.clearCookie('erp_auth', { path: '/' });
    res.redirect('/');
  } catch (error) {
    res.clearCookie('erp_auth', { path: '/' });
    res.redirect('/?auth_error=appid_callback_failed');
  }
});

app.post('/api/auth/logout', (req, res) => {
  const sessionId = cookieValue(req, 'erp_session');
  if (sessionId) sessions.delete(sessionId);
  res.clearCookie('erp_session', { path: '/' });
  res.json({ success: true });
});

app.get('/api/auth/config', (req, res) => {
  res.json({
    tenantId: appIdConfig.tenantId,
    clientId: appIdConfig.clientId ? `${appIdConfig.clientId.slice(0, 8)}...` : '',
    oauthServerUrl: appIdConfig.oauthServerUrl,
    redirectUri: process.env.IBM_APP_ID_REDIRECT_URI || null,
    isConfigured: configured(),
  });
});

// Administrator endpoints. The admin session is intentionally separate from student App ID sessions.
app.get('/api/admin/session', (req, res) => {
  res.json({ isAuthenticated: adminSessions.has(cookieValue(req, 'erp_admin') || '') });
});

app.post('/api/admin/login', (req, res) => {
  if (!adminPassword || req.body?.password !== adminPassword) {
    return res.status(401).json({ error: 'Invalid administrator password.' });
  }
  const sessionId = randomValue();
  adminSessions.add(sessionId);
  res.cookie('erp_admin', sessionId, { httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: 8 * 60 * 60 * 1000, path: '/' });
  res.json({ success: true });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  const sessionId = cookieValue(req, 'erp_admin');
  if (sessionId) adminSessions.delete(sessionId);
  res.clearCookie('erp_admin', { path: '/' });
  res.json({ success: true });
});

app.get('/api/admin/students', requireAdmin, (req, res) => {
  const students = (listStudents.all() as StudentRow[]).map((row) => ({
    ...profileFromRow(row),
    email: row.email || '',
    isLinkedToAppId: Boolean(row.appid_subject),
  }));
  res.json({ students });
});

app.post('/api/admin/students', requireAdmin, (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const rollNo = typeof req.body?.rollNo === 'string' ? req.body.rollNo.trim() : '';
  if (!email || !name || !rollNo) {
    return res.status(400).json({ error: 'Name, email, and roll number are required.' });
  }
  const existing = findStudentByEmail.get(email) as StudentRow | undefined;
  const profile = { ...defaultStudent, ...(existing ? profileFromRow(existing) : {}), ...req.body, name, email, rollNo };
  upsertStudentByEmail.run(email, JSON.stringify(profile));
  res.status(existing ? 200 : 201).json({ success: true, student: profile });
});

app.put('/api/admin/students/:email', requireAdmin, (req, res) => {
  const previousEmail = req.params.email.trim().toLowerCase();
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const rollNo = typeof req.body?.rollNo === 'string' ? req.body.rollNo.trim() : '';
  const existing = findStudentByEmail.get(previousEmail) as StudentRow | undefined;
  if (!existing) return res.status(404).json({ error: 'Student record was not found.' });
  if (!email || !name || !rollNo) return res.status(400).json({ error: 'Name, email, and roll number are required.' });
  const emailOwner = findStudentByEmail.get(email) as StudentRow | undefined;
  if (email !== previousEmail && emailOwner) return res.status(409).json({ error: 'That email is already assigned to another student.' });
  const profile = { ...defaultStudent, ...profileFromRow(existing), ...req.body, name, email, rollNo };
  updateStudentByEmail.run(email, JSON.stringify(profile), previousEmail);
  res.json({ success: true, student: profile });
});

app.delete('/api/admin/students/:email', requireAdmin, (req, res) => {
  const email = req.params.email.trim().toLowerCase();
  const result = deleteStudentByEmail.run(email);
  if (!result.changes) return res.status(404).json({ error: 'Student record was not found.' });
  res.json({ success: true });
});

// Student Profile Endpoints
app.get('/api/student', requireAuthentication, (req, res) => {
  const session = sessions.get(cookieValue(req, 'erp_session') || '');
  res.json(session?.student);
});

app.put('/api/student', requireAuthentication, (req, res) => {
  const session = sessions.get(cookieValue(req, 'erp_session') || '');
  if (!session) return res.status(401).json({ error: 'Authentication required.' });
  const updatedStudent = { ...session.student, ...req.body };
  saveStudent(session.subject, updatedStudent);
  session.student = updatedStudent;
  res.json({ success: true, student: updatedStudent });
});

// GitHub Export Raw Code Structure Endpoint
app.get('/api/export-code', (req, res) => {
  const serverJsContent = `// server.js - Express Server for College ERP with IBM Cloud App ID
const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// IBM Cloud App ID Auth Endpoint Simulation
app.post('/api/login', (req, res) => {
  const { rollNo, password } = req.body;
  // Simulating IBM App ID OIDC authentication callback
  res.json({
    success: true,
    student: {
      name: 'Sunny Kumar',
      rollNo: rollNo || '24102329',
      branch: 'CSE',
      semester: '4th',
      attendance: '92%',
      cgpa: 8.5,
      feeStatus: 'Paid'
    },
    token: 'IBM_APP_ID_JWT_SAMPLE_TOKEN'
  });
});

app.listen(PORT, () => {
  console.log(\`College ERP System running on port \${PORT}\`);
});`;

  const indexHtmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>College ERP System - IBM Cloud App ID Login</title>
  <link rel="stylesheet" href="style.css">
  <link href="https://cdn.jsdelivr.net/npm/lucide-static@0.321.0/font/lucide.min.css" rel="stylesheet">
</head>
<body class="bg-gray-100 min-h-screen flex items-center justify-center p-4">
  <div class="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
    <div class="inline-flex p-4 bg-blue-100 rounded-full text-blue-600 mb-4">
      🎓
    </div>
    <h1 class="text-2xl font-bold text-gray-800 mb-1">COLLEGE ERP SYSTEM</h1>
    <p class="text-sm text-gray-500 mb-6">Secured by IBM Cloud App ID</p>

    <div class="space-y-4">
      <button onclick="loginWithIBM()" class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition flex items-center justify-center gap-2">
        🔐 Login with IBM Cloud App ID
      </button>
      <button onclick="demoLogin()" class="w-full py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition">
        👨‍🎓 Quick Demo Login (Sunny Kumar)
      </button>
    </div>
  </div>
  <script src="script.js"></script>
</body>
</html>`;

  const styleCssContent = `/* style.css - College ERP Styling */
:root {
  --primary-color: #0f62fe;
  --secondary-color: #001d6c;
  --bg-color: #f4f7fb;
  --card-bg: #ffffff;
  --text-primary: #161616;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: var(--bg-color);
  color: var(--text-primary);
  margin: 0;
  padding: 0;
}

.dashboard-header {
  background: var(--secondary-color);
  color: white;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  margin-bottom: 1.5rem;
}`;

  const readmeContent = `# College ERP System using IBM Cloud App ID

A full-featured College Enterprise Resource Planning (ERP) web application built with Node.js, Express, and secured using IBM Cloud App ID OAuth 2.0 / OIDC authentication.

## Features
- 🔐 **Secure Login**: Authenticated via IBM Cloud App ID
- 👨‍🎓 **Student Dashboard**: Quick overview of Attendance, CGPA, and Fee status
- 👤 **Profile Management**: Complete student details for Sunny Kumar (Roll: 24102329)
- 📚 **Courses**: Enrolled subjects, faculty info, syllabus completion
- 📅 **Attendance**: Subject-wise breakdown and attendance percentage (92%)
- 📝 **Marks & Marksheet**: Semester-wise SGPA/CGPA with PDF Marksheet Download
- 💰 **Fee Status**: Receipt download and online fee payment
- 📢 **Notices**: Searchable announcements with priority badges
- 📄 **Timetable**: Weekly schedule with live class tracking
- 🌓 **Dark Mode**: Eye-safe theme toggle
- 📱 **Responsive Design**: Mobile-friendly sidebar and dashboard layout

## Tech Stack
- **Frontend**: HTML5, CSS3, JavaScript ES6 / React + Tailwind CSS
- **Backend**: Node.js + Express
- **Authentication**: IBM Cloud App ID (OAuth 2.0 / OpenID Connect)

## Setup & Running locally
1. Clone repository:
   \`\`\`bash
   git clone https://github.com/your-username/college-erp.git
   cd college-erp
   \`\`\`
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Configure \`.env\` file with your IBM Cloud App ID credentials:
   \`\`\`env
   PORT=3000
   IBM_APP_ID_TENANT_ID=your-tenant-id
   IBM_APP_ID_CLIENT_ID=your-client-id
   IBM_APP_ID_SECRET=your-client-secret
   \`\`\`
4. Start the server:
   \`\`\`bash
   npm start
   \`\`\`
5. Open browser at \`http://localhost:3000\`
`;

  res.json({
    files: [
      { name: 'server.js', path: 'server.js', content: serverJsContent },
      { name: 'index.html', path: 'public/index.html', content: indexHtmlContent },
      { name: 'style.css', path: 'public/style.css', content: styleCssContent },
      { name: 'README.md', path: 'README.md', content: readmeContent },
    ]
  });
});

// Vite Middleware for Development / Static for Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`College ERP Server running at http://localhost:${PORT}`);
  });
}

startServer();

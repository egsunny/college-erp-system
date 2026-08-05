import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const inputPath = process.argv[2];
if (!inputPath) {
  console.error('Usage: npm run import:students -- students.json');
  process.exit(1);
}

const students = JSON.parse(readFileSync(inputPath, 'utf8'));
if (!Array.isArray(students)) throw new Error('The input must be a JSON array of students.');

const dataDirectory = path.join(process.cwd(), 'data');
if (!existsSync(dataDirectory)) mkdirSync(dataDirectory, { recursive: true });
const database = new DatabaseSync(path.join(dataDirectory, 'erp.db'));
database.exec(`
  CREATE TABLE IF NOT EXISTS students (
    appid_subject TEXT UNIQUE,
    email TEXT UNIQUE,
    profile_json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const upsert = database.prepare(`
  INSERT INTO students (appid_subject, email, profile_json)
  VALUES (NULL, ?, ?)
  ON CONFLICT(email) DO UPDATE SET profile_json = excluded.profile_json, updated_at = CURRENT_TIMESTAMP
`);

for (const student of students) {
  if (!student.email || !student.rollNo || !student.name) {
    throw new Error('Every student must include name, email, and rollNo.');
  }
  upsert.run(student.email.toLowerCase(), JSON.stringify(student));
}

database.close();
console.log(`Imported ${students.length} student record(s) into data/erp.db.`);

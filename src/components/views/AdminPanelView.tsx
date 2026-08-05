import React, { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, GraduationCap, LoaderCircle, LogOut, Pencil, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import type { StudentProfile } from '../../types';

type StudentListItem = StudentProfile & { isLinkedToAppId: boolean };

const blankStudent = {
  name: '',
  email: '',
  rollNo: '',
  branch: 'Computer Science & Engineering',
  semester: '1st Semester',
  academicYear: '2025-2026',
  phone: '',
  dob: '',
  gender: '',
  bloodGroup: '',
  batch: '',
};

export const AdminPanelView: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [students, setStudents] = useState<StudentListItem[]>([]);
  const [form, setForm] = useState(blankStudent);
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadStudents = async () => {
    const response = await fetch('/api/admin/students');
    if (!response.ok) throw new Error('Unable to load students.');
    const result = await response.json();
    setStudents(result.students);
  };

  useEffect(() => {
    fetch('/api/admin/session')
      .then((response) => response.json())
      .then(async (result) => {
        setIsAuthenticated(result.isAuthenticated);
        if (result.isAuthenticated) await loadStudents();
      })
      .catch(() => {});
  }, []);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }),
      });
      if (!response.ok) throw new Error('Incorrect administrator password.');
      setIsAuthenticated(true);
      setPassword('');
      await loadStudents();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Login failed.');
    } finally { setLoading(false); }
  };

  const addStudent = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(editingEmail ? `/api/admin/students/${encodeURIComponent(editingEmail)}` : '/api/admin/students', {
        method: editingEmail ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save student.');
      setForm(blankStudent);
      setEditingEmail(null);
      setMessage(`Student record ${editingEmail ? 'updated' : 'saved'}. This email will show the saved data at login.`);
      await loadStudents();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to save student.');
    } finally { setLoading(false); }
  };

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setIsAuthenticated(false); setStudents([]);
  };

  const editStudent = (student: StudentListItem) => {
    setForm({ name: student.name, email: student.email, rollNo: student.rollNo, branch: student.branch, semester: student.semester, academicYear: student.academicYear, phone: student.phone, dob: student.dob, gender: student.gender, bloodGroup: student.bloodGroup, batch: student.batch });
    setEditingEmail(student.email);
    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setForm(blankStudent); setEditingEmail(null); setMessage(''); };

  const deleteStudent = async (student: StudentListItem) => {
    if (!window.confirm(`Delete ${student.name}'s student record? This cannot be undone.`)) return;
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(`/api/admin/students/${encodeURIComponent(student.email)}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to delete student.');
      if (editingEmail === student.email) cancelEdit();
      setMessage('Student record deleted.');
      await loadStudents();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to delete student.');
    } finally { setLoading(false); }
  };

  if (!isAuthenticated) return (
    <main className="min-h-screen bg-slate-100 dark:bg-slate-950 grid place-items-center p-5">
      <form onSubmit={login} className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 shadow-xl space-y-5">
        <a href="/" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft className="w-3.5 h-3.5" /> Student portal</a>
        <div><div className="w-11 h-11 grid place-items-center rounded-xl bg-blue-600 text-white"><ShieldCheck /></div><h1 className="mt-3 text-xl font-bold">Administrator panel</h1><p className="mt-1 text-sm text-slate-500">Add and manage student records.</p></div>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required placeholder="Administrator password" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-3 text-sm" />
        {message && <p className="text-xs text-rose-600">{message}</p>}
        <button disabled={loading} className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-60">{loading ? 'Please wait...' : 'Open admin panel'}</button>
      </form>
    </main>
  );

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <main className="min-h-screen bg-slate-100 dark:bg-slate-950 p-4 sm:p-8 text-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 text-white"><GraduationCap /></div><div><h1 className="text-xl font-bold">Student Administration</h1><p className="text-sm text-slate-500">Login data only shows for records added here.</p></div></div><div className="flex gap-3"><a href="/" className="rounded-lg border border-slate-300 px-3 py-2 text-sm">Student portal</a><button onClick={logout} className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-sm text-white"><LogOut className="w-4 h-4" /> Logout</button></div></header>
        <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <form onSubmit={addStudent} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">{editingEmail ? <Pencil className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />}<h2 className="font-bold">{editingEmail ? 'Edit student' : 'Add student'}</h2></div>
              {editingEmail && <button type="button" onClick={cancelEdit} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900"><X className="w-4 h-4" /> Cancel</button>}
            </div>
            {(['name', 'email', 'rollNo', 'branch', 'semester', 'academicYear', 'phone'] as const).map((key) => (
              <label key={key} className="block text-xs font-semibold capitalize">{key === 'rollNo' ? 'Roll number' : key.replace(/([A-Z])/g, ' $1')}
                <input type={key === 'email' ? 'email' : 'text'} required={['name', 'email', 'rollNo'].includes(key)} value={form[key]} onChange={(e) => update(key, e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-blue-950" />
              </label>
            ))}
            <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3.5 dark:border-blue-900/70 dark:bg-blue-950/20">
              <p className="mb-3 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">Personal details</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold">Date of Birth
                  <input type="date" value={form.dob} onChange={(e) => update('dob', e.target.value)} className="mt-1 w-full rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-blue-900 dark:bg-slate-950 dark:text-white" />
                </label>
                <label className="block text-xs font-semibold">Gender
                  <select value={form.gender} onChange={(e) => update('gender', e.target.value)} className="mt-1 w-full appearance-auto rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-blue-900 dark:bg-slate-950 dark:text-white">
                    <option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option><option>Prefer not to say</option>
                  </select>
                </label>
                <label className="block text-xs font-semibold sm:col-span-2">Blood Group
                  <select value={form.bloodGroup} onChange={(e) => update('bloodGroup', e.target.value)} className="mt-1 w-full appearance-auto rounded-lg border border-blue-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-blue-900 dark:bg-slate-950 dark:text-white">
                    <option value="">Select blood group</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <option key={group}>{group}</option>)}
                  </select>
                </label>
              </div>
            </div>
            <label className="block text-xs font-semibold">Batch<input type="text" value={form.batch} onChange={(e) => update('batch', e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></label>
            <button disabled={loading} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{loading ? <LoaderCircle className="mx-auto w-4 h-4 animate-spin" /> : editingEmail ? 'Update student' : 'Save student'}</button>
            {message && <p className="text-xs text-emerald-600">{message}</p>}
          </form>
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm"><div className="mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-blue-600" /><h2 className="font-bold">Saved students ({students.length})</h2></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b text-xs text-slate-500"><tr><th className="pb-3">Student</th><th className="pb-3">Roll no.</th><th className="pb-3">Course</th><th className="pb-3">Login status</th><th className="pb-3 text-right">Actions</th></tr></thead><tbody>{students.map((student) => <tr key={student.email} className="border-b border-slate-100 dark:border-slate-800"><td className="py-3"><p className="font-semibold">{student.name}</p><p className="text-xs text-slate-500">{student.email}</p></td><td>{student.rollNo}</td><td>{student.branch}<br /><span className="text-xs text-slate-500">{student.semester}</span></td><td><span className={student.isLinkedToAppId ? 'text-emerald-600' : 'text-amber-600'}>{student.isLinkedToAppId ? 'Linked' : 'Waiting for first login'}</span></td><td className="text-right"><div className="inline-flex gap-2"><button onClick={() => editStudent(student)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"><Pencil className="w-3.5 h-3.5" /> Edit</button><button onClick={() => deleteStudent(student)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"><Trash2 className="w-3.5 h-3.5" /> Delete</button></div></td></tr>)}</tbody></table>{students.length === 0 && <p className="py-10 text-center text-sm text-slate-500">No student records yet.</p>}</div></section>
        </section>
      </div>
    </main>
  );
};

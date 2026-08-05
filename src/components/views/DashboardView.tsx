import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  CreditCard,
  Bell,
  Award,
  TrendingUp,
  Clock,
  ArrowRight,
  CheckCircle2,
  Calendar,
  Download,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';

export const DashboardView: React.FC = () => {
  const {
    student,
    courses,
    subjectAttendance,
    semesterResults,
    notices,
    timetable,
    setCurrentView,
  } = useAuth();

  // CGPA trend data for graph
  const gpaData = semesterResults.map((sem) => ({
    semester: sem.semester.replace(' Semester', ''),
    SGPA: sem.sgpa,
    CGPA: sem.cgpa,
  }));

  // Attendance bar graph data
  const attendanceData = subjectAttendance.map((sub) => ({
    subject: sub.code,
    percentage: sub.percentage,
  }));

  // Filter today's timetable (e.g. Monday)
  const todayClasses = timetable.filter((t) => t.day === 'Monday');

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero Student Header Banner */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={student.photoUrl}
            alt={student.name}
            className="w-14 h-14 rounded-full object-cover ring-2 ring-blue-500/30"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-800 dark:text-white">
                Welcome back, {student.name}
              </h1>
              <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded text-xs font-mono font-medium">
                ID: {student.rollNo}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {student.branch} • {student.semester} • Academic Advisor: {student.advisorName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCurrentView('marks')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Marksheet PDF</span>
          </button>
          <button
            onClick={() => setCurrentView('timetable')}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold transition flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Timetable</span>
          </button>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Attendance Card */}
        <div
          onClick={() => setCurrentView('attendance')}
          className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
            Attendance
          </p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800 dark:text-white">
              {student.attendancePercentage}%
            </span>
            <span className="text-emerald-500 text-xs font-medium mb-1">+2.4%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-3">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${student.attendancePercentage}%` }}
            ></div>
          </div>
        </div>

        {/* CGPA Card */}
        <div
          onClick={() => setCurrentView('marks')}
          className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
            Current CGPA
          </p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800 dark:text-white">
              {student.cgpa}
            </span>
            <span className="text-slate-400 text-xs font-medium mb-1">Sem 4</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex gap-2">
            <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded font-medium">
              CSE Branch
            </span>
          </div>
        </div>

        {/* Fee Status Card */}
        <div
          onClick={() => setCurrentView('fees')}
          className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
            Fee Status
          </p>
          <div className="flex items-end justify-between">
            <span className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight uppercase">
              {student.feeStatus}
            </span>
            <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400 italic">No pending dues</p>
        </div>

        {/* Security Card */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs border-l-4 border-l-blue-500">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
            Security
          </p>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-4 h-4 text-blue-600 font-bold text-xs flex items-center justify-center">
              IBM
            </div>
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Cloud App ID
            </span>
          </div>
          <p className="mt-3 text-[10px] text-slate-400 font-mono">
            Session Active: 42m remaining
          </p>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CGPA Progress Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Academic Performance Trend (SGPA / CGPA)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Semester-wise grade growth trajectory
              </p>
            </div>
            <button
              onClick={() => setCurrentView('marks')}
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              View Marks
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gpaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="sgpaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="semester" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis domain={[6, 10]} stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="SGPA"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#sgpaGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="CGPA"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject-wise Attendance Chart */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-emerald-600" />
                Subject-wise Attendance Breakdown
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Minimum 75% required for examination eligibility
              </p>
            </div>
            <button
              onClick={() => setCurrentView('attendance')}
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline"
            >
              View Log
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="subject" stroke="#94a3b8" fontSize={12} tickLine={false} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="percentage" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section: Today's Schedule & Recent Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Timetable Widget */}
        <div className="lg:col-span-1 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Monday Schedule
            </h3>
            <button
              onClick={() => setCurrentView('timetable')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Full Timetable
            </button>
          </div>

          <div className="space-y-3">
            {todayClasses.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {item.subjectCode} - {item.subjectName}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                    {item.room} • {item.instructor}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-mono font-bold rounded-lg text-[10px]">
                    {item.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notices Announcement Feed */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-rose-500" />
              Official Campus Announcements
            </h3>
            <button
              onClick={() => setCurrentView('notices')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {notices.slice(0, 3).map((notice) => (
              <div
                key={notice.id}
                onClick={() => setCurrentView('notices')}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 transition cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      notice.priority === 'High'
                        ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        : notice.priority === 'Medium'
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                        : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    }`}
                  >
                    {notice.priority} Priority • {notice.category}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">{notice.date}</span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {notice.title}
                </h4>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {notice.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

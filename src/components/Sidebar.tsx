import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ViewType } from '../types';
import {
  LayoutDashboard,
  User,
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  CreditCard,
  Calendar,
  Bell,
  LogOut,
  Github,
  Award,
  ChevronRight,
  Code2,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { student, currentView, setCurrentView, logout, unreadNoticesCount, session } = useAuth();

  const navItems: { id: ViewType; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'courses', label: 'My Courses', icon: <BookOpen className="w-5 h-5" />, badge: '6' },
    { id: 'attendance', label: 'Attendance', icon: <CalendarCheck className="w-5 h-5" />, badge: `${student.attendancePercentage}%` },
    { id: 'marks', label: 'Marks & CGPA', icon: <FileSpreadsheet className="w-5 h-5" />, badge: `${student.cgpa}` },
    { id: 'fees', label: 'Fee Status', icon: <CreditCard className="w-5 h-5" />, badge: student.feeStatus },
    { id: 'timetable', label: 'Timetable', icon: <Calendar className="w-5 h-5" /> },
    { id: 'notices', label: 'Notices', icon: <Bell className="w-5 h-5" />, badge: unreadNoticesCount > 0 ? unreadNoticesCount : undefined },
    { id: 'profile', label: 'My Profile', icon: <User className="w-5 h-5" /> },
  ];

  const handleNavClick = (view: ViewType) => {
    setCurrentView(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-[57px] left-0 z-40 h-screen lg:h-[calc(100vh-57px)] w-64 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 flex-1 overflow-y-auto">
          {/* Header student card */}
          <div className="mb-6 p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 rounded-xl flex items-center gap-3">
            <img
              src={student.photoUrl}
              alt={student.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/30"
            />
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">{student.name}</h2>
              <p className="text-xs text-slate-400 truncate">Roll No: {student.rollNo}</p>
              <div className="mt-1 flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{session.authProvider}</span>
              </div>
            </div>
          </div>

          <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Menu
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}-btn`}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg font-medium text-xs sm:text-sm transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isActive ? (
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400"></div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">{item.icon}</span>
                    )}
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        isActive
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                          : item.id === 'notices'
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            onClick={logout}
            id="sidebar-logout-btn"
            className="flex items-center justify-center w-full gap-2 px-4 py-2 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 bg-red-50 dark:bg-red-950/40 rounded-lg hover:bg-red-100 dark:hover:bg-red-950/80 transition-colors font-medium text-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Session</span>
          </button>
        </div>
      </aside>
    </>
  );
};

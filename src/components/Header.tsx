import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Bell,
  Sun,
  Moon,
  ShieldCheck,
  LogOut,
  User,
  Menu,
  X,
  Search,
  BookOpen,
  Award,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, isSidebarOpen }) => {
  const {
    student,
    session,
    logout,
    darkMode,
    toggleDarkMode,
    unreadNoticesCount,
    setCurrentView,
    setShowConfigModal,
  } = useAuth();

  const [time, setTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-2xs transition-colors duration-200">
      <div className="px-4 sm:px-8 h-full flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            id="mobile-sidebar-toggle-btn"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden focus:outline-hidden"
            aria-label="Toggle Navigation"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-xs">
              C
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-tight">
                  CONNECT SR
                </h1>
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded text-xs font-mono">
                  v2.4.0
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                College Management Portal • Powered by IBM Cloud
              </p>
            </div>
          </div>
        </div>

        {/* Center: Live Clock & Search trigger */}
        <div className="hidden md:flex items-center gap-4">
          <div className="text-xs font-mono font-medium px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{time}</span>
          </div>

          <button
            onClick={() => setCurrentView('notices')}
            id="header-notices-search-btn"
            className="flex items-center gap-2 text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg px-3 py-1.5 transition w-44"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search notices...</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleDarkMode}
            id="dark-mode-toggle-btn"
            className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              id="notifications-bell-btn"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition relative"
            >
              <Bell className="w-5 h-5" />
              {unreadNoticesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-4 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    College Notifications
                  </h3>
                  <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
                    {unreadNoticesCount} new
                  </span>
                </div>
                <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
                  <div
                    onClick={() => {
                      setCurrentView('notices');
                      setShowNotifications(false);
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition text-xs"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      Mid-Term Exam Schedule Published
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Check 4th sem timetable and dates.
                    </p>
                  </div>
                  <div
                    onClick={() => {
                      setCurrentView('notices');
                      setShowNotifications(false);
                    }}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition text-xs"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      IBM App ID Hackathon
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      National Cloud Hackathon registrations open!
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setCurrentView('notices');
                    setShowNotifications(false);
                  }}
                  className="w-full mt-3 text-center text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-2 border-t border-slate-100 dark:border-slate-700"
                >
                  View All Notices
                </button>
              </div>
            )}
          </div>

          {/* Student Profile Quick View */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setCurrentView('profile')}
              id="header-profile-avatar-btn"
              className="flex items-center gap-2.5 text-left group focus:outline-hidden"
            >
              <img
                src={student.photoUrl}
                alt={student.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500/30 group-hover:ring-blue-500 transition"
              />
              <div className="hidden lg:block">
                <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                  {student.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Roll: {student.rollNo}
                </div>
              </div>
            </button>

            {/* Logout */}
            <button
              onClick={logout}
              id="header-logout-btn"
              className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition ml-1"
              title="Logout from IBM Cloud App ID Session"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Lock,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CreditCard,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { loginWithIBMAppID } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const authError = new URLSearchParams(window.location.search).get('auth_error');

  const handleLogin = () => {
    setIsLoggingIn(true);
    setTimeout(() => {
      loginWithIBMAppID();
      setIsLoggingIn(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-blue-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/20 text-slate-800 dark:text-slate-100 flex flex-col justify-between font-sans">
      {/* Top Navbar */}
      <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-6 sm:px-12 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-base shadow-sm">
            C
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white leading-tight flex items-center gap-2">
              CONNECT SR
              <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-full text-[10px] font-semibold tracking-wide">
                v2.4 ERP
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">College ERP & Student Management Portal</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/60">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Portal Online</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-16 flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left column: Branding & Features */}
        <div className="flex-1 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/70 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Unified Academic Management System</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            Welcome to <br />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              CONNECT SR Portal
            </span>
          </h1>

          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
            Access real-time attendance records, subject gradebooks, fee receipts, class timetables, and official college notices seamlessly in one dashboard.
          </p>

          {/* Quick Feature Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3">
              <div className="p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded-lg shrink-0">
                <CalendarCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Live Attendance</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Subject-wise percentage & logs</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Marks & CGPA</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Semester results & grade sheets</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 shadow-xs flex items-start gap-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Fee Receipts</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Online fee payment status</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Login Card */}
        <div className="w-full max-w-md">
          <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-2xl p-8 shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-2xl shadow-md flex items-center justify-center mx-auto mb-3">
                <GraduationCap className="w-7 h-7" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Student & Faculty Login
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Sign in with your official college credentials to enter the CONNECT SR portal
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={handleLogin}
                disabled={isLoggingIn}
                id="portal-login-action-btn"
                className="w-full py-3.5 px-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 text-sm group"
              >
                {isLoggingIn ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Sign In to Student Portal</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
              {authError === 'student_not_found' && (
                <p className="mt-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                  Your student record was not found. Please ask an administrator to add it.
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Single Sign-On (SSO) Protected</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Lock className="w-4 h-4 text-blue-500 shrink-0" />
                <span>256-bit Encrypted Student Authentication</span>
              </div>
            </div>

            <div className="text-center">
              <a href="/?admin=true" className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                Administrator panel
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-14 border-t border-slate-200/80 dark:border-slate-800/80 px-6 sm:px-12 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md gap-2 sm:gap-0">
        <div>© 2026 CONNECT SR • College Management System</div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer">Helpdesk</span>
          <span className="hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer">Privacy Policy</span>
          <span className="hover:text-slate-600 dark:hover:text-slate-300 transition cursor-pointer">Terms of Service</span>
        </div>
      </footer>
    </div>
  );
};

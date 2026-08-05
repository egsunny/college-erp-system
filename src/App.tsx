import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { IBMAppIDConfigModal } from './components/IBMAppIDConfigModal';
import { DashboardView } from './components/views/DashboardView';
import { ProfileView } from './components/views/ProfileView';
import { CoursesView } from './components/views/CoursesView';
import { AttendanceView } from './components/views/AttendanceView';
import { MarksView } from './components/views/MarksView';
import { FeesView } from './components/views/FeesView';
import { TimetableView } from './components/views/TimetableView';
import { NoticesView } from './components/views/NoticesView';
import { GitHubExportView } from './components/views/GitHubExportView';
import { LoginView } from './components/views/LoginView';
import { AdminPanelView } from './components/views/AdminPanelView';

const MainAppContent: React.FC = () => {
  const { session, currentView, showConfigModal, setShowConfigModal } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // If user session is unauthenticated, render IBM Cloud App ID Login screen
  if (!session.isAuthenticated) {
    return (
      <>
        <LoginView />
        <IBMAppIDConfigModal
          isOpen={showConfigModal}
          onClose={() => setShowConfigModal(false)}
        />
      </>
    );
  }

  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'profile':
        return <ProfileView />;
      case 'courses':
        return <CoursesView />;
      case 'attendance':
        return <AttendanceView />;
      case 'marks':
        return <MarksView />;
      case 'fees':
        return <FeesView />;
      case 'timetable':
        return <TimetableView />;
      case 'notices':
        return <NoticesView />;
      case 'appid-config':
      case 'github-export':
        return <GitHubExportView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 flex flex-col">
      {/* Top Header */}
      <Header
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Navigation Sidebar */}
        <Sidebar
          isOpen={isSidebarOpen}
          onCloseMobile={() => setIsSidebarOpen(false)}
        />

        {/* Content View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* IBM Cloud App ID Settings Modal */}
      <IBMAppIDConfigModal
        isOpen={showConfigModal}
        onClose={() => setShowConfigModal(false)}
      />
    </div>
  );
};

export default function App() {
  const isAdminPanel = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('admin') === 'true';

  if (isAdminPanel) {
    return <AdminPanelView />;
  }

  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

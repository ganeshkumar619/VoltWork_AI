import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './lib/auth.tsx';
import { I18nProvider, useI18n } from './lib/i18n.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar } from './components/Sidebar.tsx';
import { ElectricBg } from './components/ElectricBg.tsx';
import { ShieldCheck, Activity, Wifi, Terminal } from 'lucide-react';

// Public Pages
import { LandingPage } from './pages/LandingPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard.tsx';
import { JobsManagement } from './pages/admin/JobsManagement.tsx';
import { JobDetailAdmin } from './pages/admin/JobDetailAdmin.tsx';
import { WorkerManagement } from './pages/admin/WorkerManagement.tsx';
import { CustomerManagement } from './pages/admin/CustomerManagement.tsx';
import { SalaryManagement } from './pages/admin/SalaryManagement.tsx';
import { AttendanceManagement } from './pages/admin/AttendanceManagement.tsx';
import { PaymentsManagement } from './pages/admin/PaymentsManagement.tsx';
import { AnalyticsPage } from './pages/admin/AnalyticsPage.tsx';
import { CategoriesPage } from './pages/admin/CategoriesPage.tsx';
import { SMSLogsPage } from './pages/admin/SMSLogsPage.tsx';
import { AuditLogsPage } from './pages/admin/AuditLogsPage.tsx';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard.tsx';
import { NewRequestPage } from './pages/customer/NewRequestPage.tsx';
import { JobDetailCustomer } from './pages/customer/JobDetailCustomer.tsx';
import { CustomerHistoryPage } from './pages/customer/CustomerHistoryPage.tsx';

// Worker Pages
import { WorkerDashboard } from './pages/worker/WorkerDashboard.tsx';
import { JobDetailWorker } from './pages/worker/JobDetailWorker.tsx';
import { WorkerAttendancePage } from './pages/worker/WorkerAttendancePage.tsx';
import { WorkerSalaryPage } from './pages/worker/WorkerSalaryPage.tsx';

const AppContent: React.FC = () => {
  const { user, login } = useAuth();
  const { t } = useI18n();

  // Navigation State
  const [currentView, setCurrentView] = useState<string>('landing');
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auto route upon authentication
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        setCurrentView('admin');
        setActiveTab('overview');
      } else if (user.role === 'customer') {
        setCurrentView('customer');
        setActiveTab('my_jobs');
      } else if (user.role === 'worker') {
        setCurrentView('worker');
        setActiveTab('dashboard');
      }
      setSelectedJobId(null);
    } else {
      if (currentView !== 'login' && currentView !== 'register') {
        setCurrentView('landing');
      }
    }
  }, [user]);

  // Quick 1-click login handler for testing
  const handleQuickLogin = async (email: string, pass: string) => {
    try {
      const u = await login(email, pass);
      if (u.role === 'admin') {
        setCurrentView('admin');
        setActiveTab('overview');
      } else if (u.role === 'customer') {
        setCurrentView('customer');
        setActiveTab('my_jobs');
      } else if (u.role === 'worker') {
        setCurrentView('worker');
        setActiveTab('dashboard');
      }
    } catch (err: any) {
      alert(err.message || 'Login failed');
    }
  };

  const handleSelectJob = (jobId: string) => {
    setSelectedJobId(jobId);
  };

  const handleBackFromJob = () => {
    setSelectedJobId(null);
  };

  const handleTabSelection = (tab: string) => {
    setSelectedJobId(null);
    if (!user) {
      if (tab === 'login' || tab === 'register' || tab === 'landing') {
        setCurrentView(tab);
      }
    } else {
      if (tab === 'billing') {
        setActiveTab('billing');
      } else {
        setActiveTab(tab);
      }
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 font-sans flex flex-col antialiased selection:bg-cyan-500 selection:text-slate-950">
      {/* Immersive Cosmic Matrix Ambient Background */}
      <ElectricBg />

      {/* Main Top Navigation Bar */}
      <Navbar
        currentTab={activeTab}
        onSelectTab={handleTabSelection}
        onOpenMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
        onSelectJob={handleSelectJob}
      />

      {/* Main Page Layout */}
      <main className="relative z-10 flex-1 flex flex-col">
        {!user ? (
          // Public Views
          <div className="flex-1">
            {currentView === 'landing' && (
              <LandingPage
                onNavigate={(page) => {
                  setSelectedJobId(null);
                  setCurrentView(page);
                }}
                onQuickLogin={handleQuickLogin}
              />
            )}

            {currentView === 'login' && (
              <LoginPage
                onNavigate={(page) => setCurrentView(page)}
                onLoginSuccess={(role) => {
                  if (role === 'admin') {
                    setCurrentView('admin');
                    setActiveTab('overview');
                  } else if (role === 'customer') {
                    setCurrentView('customer');
                    setActiveTab('my_jobs');
                  } else if (role === 'worker') {
                    setCurrentView('worker');
                    setActiveTab('dashboard');
                  }
                }}
              />
            )}

            {currentView === 'register' && (
              <RegisterPage
                onNavigate={(page) => setCurrentView(page)}
                onRegisterSuccess={() => {
                  setCurrentView('customer');
                  setActiveTab('my_jobs');
                }}
              />
            )}
          </div>
        ) : (
          // Authenticated Portal Layout (Admin / Customer / Worker)
          <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
            {/* Sidebar */}
            <div className="md:w-64 shrink-0">
              <Sidebar
                activeTab={activeTab}
                onSelectTab={(tab) => {
                  setSelectedJobId(null);
                  setActiveTab(tab);
                }}
                isOpenMobile={mobileMenuOpen}
                onCloseMobile={() => setMobileMenuOpen(false)}
              />
            </div>

            {/* Portal Content Workspace */}
            <div className="flex-1 min-w-0">
              {/* ADMIN ROLE PORTAL */}
              {user.role === 'admin' && (
                <div>
                  {selectedJobId ? (
                    <JobDetailAdmin jobId={selectedJobId} onBack={handleBackFromJob} />
                  ) : (
                    <>
                      {(activeTab === 'overview' || activeTab === 'dashboard') && (
                        <AdminDashboard
                          onSelectJob={handleSelectJob}
                          onNavigate={(tab) => setActiveTab(tab)}
                        />
                      )}
                      {activeTab === 'jobs' && <JobsManagement onSelectJob={handleSelectJob} />}
                      {activeTab === 'workers' && <WorkerManagement />}
                      {activeTab === 'customers' && <CustomerManagement />}
                      {activeTab === 'salaries' && <SalaryManagement />}
                      {activeTab === 'attendance' && <AttendanceManagement />}
                      {(activeTab === 'billing' || activeTab === 'payments') && <PaymentsManagement />}
                      {activeTab === 'analytics' && <AnalyticsPage />}
                      {activeTab === 'categories' && <CategoriesPage />}
                      {activeTab === 'sms_logs' && <SMSLogsPage />}
                      {activeTab === 'audit_logs' && <AuditLogsPage />}
                    </>
                  )}
                </div>
              )}

              {/* CUSTOMER ROLE PORTAL */}
              {user.role === 'customer' && (
                <div>
                  {selectedJobId ? (
                    <JobDetailCustomer jobId={selectedJobId} onBack={handleBackFromJob} />
                  ) : (
                    <>
                      {(activeTab === 'my_jobs' || activeTab === 'dashboard') && (
                        <CustomerDashboard
                          onSelectJob={handleSelectJob}
                          onNavigate={(tab) => setActiveTab(tab)}
                        />
                      )}
                      {activeTab === 'new_request' && (
                        <NewRequestPage
                          onSuccess={(newId) => setSelectedJobId(newId)}
                          onCancel={() => setActiveTab('my_jobs')}
                        />
                      )}
                      {activeTab === 'history' && (
                        <CustomerHistoryPage onSelectJob={handleSelectJob} />
                      )}
                    </>
                  )}
                </div>
              )}

              {/* WORKER ROLE PORTAL */}
              {user.role === 'worker' && (
                <div>
                  {selectedJobId ? (
                    <JobDetailWorker jobId={selectedJobId} onBack={handleBackFromJob} />
                  ) : (
                    <>
                      {(activeTab === 'dashboard' || activeTab === 'jobs') && (
                        <WorkerDashboard
                          onSelectJob={handleSelectJob}
                          onNavigate={(tab) => setActiveTab(tab)}
                        />
                      )}
                      {activeTab === 'attendance' && <WorkerAttendancePage />}
                      {activeTab === 'salary' && <WorkerSalaryPage />}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Immersive UI Telemetry Footer */}
      <footer className="h-12 border-t border-white/5 bg-black/40 backdrop-blur-md flex items-center justify-between px-6 text-[10px] text-slate-500 font-medium z-20">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5 text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            DATABASE CONNECTED
          </span>
          <span className="hidden sm:flex items-center gap-1.5 text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            NODE V2.4 SECURE
          </span>
          <span className="hidden md:inline text-slate-600 font-mono">
            BUILD // 2026.08.PROD
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-slate-400 font-mono tracking-wider">VOLTWORK OS 3.7</span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-400 font-bold uppercase tracking-widest text-[9px]">ENTERPRISE EDITION</span>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </I18nProvider>
  );
}

export default App;

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { NewClaim } from './pages/NewClaim';
import { UserClaims } from './pages/UserClaims';
import { ClaimDetail } from './pages/ClaimDetail';
import { EmployeeSpace } from './pages/EmployeeSpace';
import { AdminSpace } from './pages/AdminSpace';

function MainAppContent() {
  const { user, loading } = useAuth();
  const { dir, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);

  const navigateToClaimDetail = (claimId: string) => {
    setSelectedClaimId(claimId);
    setActiveTab('claim-detail');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 animate-pulse flex items-center justify-center font-bold text-2xl font-serif">
          S
        </div>
        <div className="text-sm font-medium text-slate-400">{t('loading')}</div>
      </div>
    );
  }

  return (
    <div dir={dir} className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' && (
          <Home
            onNavigate={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'login' && (
          <Login
            onSuccess={() => setActiveTab(user?.role === 'ADMIN' ? 'admin-space' : user?.role === 'EMPLOYEE' ? 'employee-space' : 'user-claims')}
            onNavigateRegister={() => setActiveTab('register')}
          />
        )}

        {activeTab === 'register' && (
          <Register
            onSuccess={() => setActiveTab('user-claims')}
            onNavigateLogin={() => setActiveTab('login')}
          />
        )}

        {activeTab === 'profile' && <Profile />}

        {activeTab === 'new-claim' && (
          <NewClaim
            onSuccess={(claimId) => navigateToClaimDetail(claimId)}
          />
        )}

        {activeTab === 'user-claims' && (
          <UserClaims
            onSelectClaim={(id) => navigateToClaimDetail(id)}
            onNavigateNewClaim={() => setActiveTab('new-claim')}
          />
        )}

        {activeTab === 'claim-detail' && selectedClaimId && (
          <ClaimDetail
            claimId={selectedClaimId}
            onBack={() => setActiveTab(user?.role === 'ADMIN' ? 'admin-space' : user?.role === 'EMPLOYEE' ? 'employee-space' : 'user-claims')}
          />
        )}

        {activeTab === 'employee-space' && (
          <EmployeeSpace onSelectClaim={(id) => navigateToClaimDetail(id)} />
        )}

        {activeTab === 'admin-space' && (
          <AdminSpace onSelectClaim={(id) => navigateToClaimDetail(id)} />
        )}
      </main>

      <Footer />

    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}

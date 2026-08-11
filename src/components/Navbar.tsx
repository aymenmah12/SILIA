import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Car,
  FilePlus,
  FileText,
  UserCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  User,
  Globe,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const roleLabel = () => {
    if (!user) return null;
    if (user.role === 'ADMIN')
      return (
        <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-red-200">
          <ShieldCheck className="w-3.5 h-3.5" /> {t('roleAdmin')}
        </span>
      );
    if (user.role === 'EMPLOYEE')
      return (
        <span className="inline-flex items-center gap-1 bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-indigo-200">
          <UserCheck className="w-3.5 h-3.5" /> {t('roleEmployee')}
        </span>
      );
    return (
      <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
        <User className="w-3.5 h-3.5" /> {t('roleUser')}
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <button
            id="nav-brand-btn"
            onClick={() => handleNav('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform">
              <Car className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-2xl font-black tracking-wider text-white font-serif flex items-center gap-1.5">
                {t('brand')}
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-400 tracking-tight">
                {t('subtitle')}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              id="nav-link-home"
              onClick={() => handleNav('home')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'home'
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {t('navHome')}
            </button>

            {!user && (
              <>
                <button
                  id="nav-link-login"
                  onClick={() => handleNav('login')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === 'login'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {t('navLogin')}
                </button>
                <button
                  id="nav-link-register"
                  onClick={() => handleNav('register')}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 shadow-md transition-all transform active:scale-95"
                >
                  {t('navRegister')}
                </button>
              </>
            )}

            {user && user.role === 'USER' && (
              <>
                <button
                  id="nav-link-user-claims"
                  onClick={() => handleNav('user-claims')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    activeTab === 'user-claims'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  {t('navMyClaims')}
                </button>
                <button
                  id="nav-link-new-claim"
                  onClick={() => handleNav('new-claim')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    activeTab === 'new-claim'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-emerald-400 hover:text-emerald-300 hover:bg-slate-800'
                  }`}
                >
                  <FilePlus className="w-4 h-4" />
                  {t('navNewClaim')}
                </button>
              </>
            )}

            {user && user.role === 'EMPLOYEE' && (
              <button
                id="nav-link-employee-space"
                onClick={() => handleNav('employee-space')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'employee-space'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-indigo-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                {t('navEmployeeSpace')}
              </button>
            )}

            {user && user.role === 'ADMIN' && (
              <button
                id="nav-link-admin-space"
                onClick={() => handleNav('admin-space')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  activeTab === 'admin-space'
                    ? 'bg-red-600 text-white font-semibold'
                    : 'text-red-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                {t('navAdminSpace')}
              </button>
            )}
          </nav>

          {/* Right Controls: Language Switcher & User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher Button */}
            <button
              id="language-switcher-btn"
              onClick={toggleLanguage}
              title={language === 'fr' ? 'Changer de langue vers l\'Arabe' : 'تغيير اللغة إلى الفرنسية'}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs sm:text-sm font-bold text-blue-300 hover:text-white border border-slate-700 flex items-center gap-1.5 transition-all shadow-xs"
            >
              <Globe className="w-4 h-4 text-blue-400" />
              <span>{language === 'fr' ? 'العربية' : 'Français'}</span>
            </button>

            {/* User Profile & Logout section */}
            {user && (
              <div className="hidden lg:flex items-center gap-3 pl-3 border-l border-slate-800">
                <button
                  id="nav-user-profile-btn"
                  onClick={() => handleNav('profile')}
                  className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-blue-400 text-sm">
                    {user.prenom?.[0]}
                    {user.nom?.[0]}
                  </div>
                  <div className="text-xs">
                    <div className="font-semibold text-white max-w-[130px] truncate">
                      {user.prenom} {user.nom}
                    </div>
                    <div>{roleLabel()}</div>
                  </div>
                </button>

                <button
                  id="nav-logout-btn"
                  onClick={() => {
                    logout();
                    handleNav('home');
                  }}
                  title={t('navLogout')}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <div className="flex lg:hidden items-center">
              <button
                id="mobile-menu-toggle-btn"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800 focus:outline-none"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top duration-200">
          <button
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium ${
              activeTab === 'home' ? 'bg-blue-600 text-white' : 'text-slate-300'
            }`}
          >
            {t('navHome')}
          </button>

          {!user ? (
            <>
              <button
                onClick={() => handleNav('login')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium ${
                  activeTab === 'login' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
              >
                {t('navLogin')}
              </button>
              <button
                onClick={() => handleNav('register')}
                className="w-full text-center px-4 py-3 rounded-lg text-base font-semibold text-white bg-blue-600 hover:bg-blue-500 shadow-md"
              >
                {t('navRegister')}
              </button>
            </>
          ) : (
            <>
              {user.role === 'USER' && (
                <>
                  <button
                    onClick={() => handleNav('user-claims')}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium flex items-center gap-2 ${
                      activeTab === 'user-claims' ? 'bg-blue-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <FileText className="w-5 h-5" />
                    {t('navMyClaims')}
                  </button>
                  <button
                    onClick={() => handleNav('new-claim')}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium flex items-center gap-2 ${
                      activeTab === 'new-claim' ? 'bg-blue-600 text-white' : 'text-emerald-400'
                    }`}
                  >
                    <FilePlus className="w-5 h-5" />
                    {t('navNewClaim')}
                  </button>
                </>
              )}

              {user.role === 'EMPLOYEE' && (
                <button
                  onClick={() => handleNav('employee-space')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium flex items-center gap-2 ${
                    activeTab === 'employee-space' ? 'bg-indigo-600 text-white' : 'text-indigo-300'
                  }`}
                >
                  <UserCheck className="w-5 h-5" />
                  {t('navEmployeeSpace')}
                </button>
              )}

              {user.role === 'ADMIN' && (
                <button
                  onClick={() => handleNav('admin-space')}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium flex items-center gap-2 ${
                    activeTab === 'admin-space' ? 'bg-red-600 text-white' : 'text-red-300'
                  }`}
                >
                  <ShieldCheck className="w-5 h-5" />
                  {t('navAdminSpace')}
                </button>
              )}

              <button
                onClick={() => handleNav('profile')}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-base font-medium flex items-center gap-2 ${
                  activeTab === 'profile' ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
              >
                <User className="w-5 h-5" />
                {t('navProfile')} ({user.prenom} {user.nom})
              </button>

              <button
                onClick={() => {
                  logout();
                  handleNav('home');
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-red-400 flex items-center gap-2 hover:bg-slate-800"
              >
                <LogOut className="w-5 h-5" />
                {t('navLogout')}
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};

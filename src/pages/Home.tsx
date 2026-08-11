import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  FilePlus,
  ShieldCheck,
  FileText,
  UserPlus,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
  FolderKanban,
  Users,
} from 'lucide-react';

interface Props {
  onNavigate: (tab: string) => void;
}

export const Home: React.FC<Props> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold tracking-wide uppercase">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            {t('homeHeroBadge')}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-serif text-white leading-tight tracking-tight">
            {t('homeHeroTitle')}
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            {t('homeHeroDesc')}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {!user ? (
              <>
                <button
                  onClick={() => onNavigate('register')}
                  className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/30 flex items-center gap-2 transition-all transform active:scale-95"
                >
                  <UserPlus className="w-5 h-5" />
                  {t('homeCreateAccount')}
                </button>
                <button
                  onClick={() => onNavigate('login')}
                  className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-sm flex items-center gap-2 transition-colors"
                >
                  <Lock className="w-5 h-5 text-slate-400" />
                  {t('homeLogin')}
                </button>
              </>
            ) : (
              <>
                {user.role === 'USER' && (
                  <>
                    <button
                      onClick={() => onNavigate('new-claim')}
                      className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all transform active:scale-95"
                    >
                      <FilePlus className="w-5 h-5" />
                      {t('homeDeclareNew')}
                    </button>
                    <button
                      onClick={() => onNavigate('user-claims')}
                      className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm border border-slate-700 flex items-center gap-2 transition-colors"
                    >
                      <FileText className="w-5 h-5 text-blue-400" />
                      {t('homeViewClaims')}
                    </button>
                  </>
                )}

                {user.role === 'EMPLOYEE' && (
                  <button
                    onClick={() => onNavigate('employee-space')}
                    className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
                  >
                    <FolderKanban className="w-5 h-5" />
                    {t('homeAccessEmployee')}
                  </button>
                )}

                {user.role === 'ADMIN' && (
                  <button
                    onClick={() => onNavigate('admin-space')}
                    className="px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm shadow-lg shadow-red-600/30 flex items-center gap-2 transition-all"
                  >
                    <ShieldAlert className="w-5 h-5" />
                    {t('homeAccessAdmin')}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-white">
            {t('homeFeaturesTitle')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('homeFeaturesSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <FilePlus className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('homeStep1Title')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('homeStep1Desc')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('homeStep2Title')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('homeStep2Desc')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('homeStep3Title')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('homeStep3Desc')}
            </p>
          </div>
        </div>
      </section>

      {/* Role Overview Section */}
      <section className="bg-slate-100 dark:bg-slate-900/50 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
        <h3 className="text-xl font-bold font-serif text-slate-900 dark:text-white">
          {t('homeSpacesTitle')}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-blue-600 font-semibold text-sm mb-2">
              <Users className="w-4 h-4" /> {t('homeUserSpaceTitle')}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('homeUserSpaceDesc')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm mb-2">
              <FolderKanban className="w-4 h-4" /> {t('homeEmpSpaceTitle')}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('homeEmpSpaceDesc')}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-red-600 font-semibold text-sm mb-2">
              <ShieldAlert className="w-4 h-4" /> {t('homeAdminSpaceTitle')}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('homeAdminSpaceDesc')}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

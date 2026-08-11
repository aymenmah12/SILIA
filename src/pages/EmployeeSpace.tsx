import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { Claim } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { UserCheck, Search, Eye, FolderKanban, Calendar, MapPin } from 'lucide-react';

interface Props {
  onSelectClaim: (claimId: string) => void;
}

export const EmployeeSpace: React.FC<Props> = ({ onSelectClaim }) => {
  const { user } = useAuth();
  const { t, formatStatus } = useLanguage();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchAssignedClaims = async () => {
    setLoading(true);
    try {
      const list = await api.getClaims({ search, status: statusFilter });
      setClaims(list);
    } catch (err) {
      console.error('Erreur espace employé:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedClaims();
  }, [statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchAssignedClaims();
  };

  if (user?.role !== 'EMPLOYEE') return null;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-indigo-800 shadow-xl space-y-2">
        <div className="flex items-center gap-2 text-indigo-300 font-semibold text-xs uppercase tracking-wider">
          <UserCheck className="w-4 h-4" /> {t('empHeaderBadge')}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-serif text-white">
          {t('empWelcome')}, {user.prenom} {user.nom}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300">
          {t('empMatricule')} : <code className="font-mono bg-indigo-950 px-2 py-0.5 rounded border border-indigo-700 text-indigo-200">{user.matricule}</code> • {user.role_description || 'Gestionnaire de sinistres'}
        </p>
      </div>

      {/* Permissions Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
          <span className="text-slate-500">{t('empPermViewAll')} :</span>
          <span className="font-bold text-slate-900 dark:text-white">
            {user.can_view_all ? t('empPermGlobal') : t('empPermAssignedOnly')}
          </span>
        </div>
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
          <span className="text-slate-500">{t('empPermEditStatus')} :</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {user.can_edit_status ? t('empPermAllowed') : t('empPermRestricted')}
          </span>
        </div>
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
          <span className="text-slate-500">{t('empPermAddNotes')} :</span>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">
            {user.can_add_notes ? t('empPermAllowed') : t('empPermRestricted')}
          </span>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('empSearchPlaceholder')}
              className="w-full pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl"
          >
            {t('filterBtn')}
          </button>
        </form>

        <div className="w-full md:w-64">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
          >
            <option value="ALL">{t('filterAllStatus')}</option>
            <option value="Déclaration envoyée">{formatStatus('Déclaration envoyée')}</option>
            <option value="En cours de traitement">{formatStatus('En cours de traitement')}</option>
            <option value="En cours d’expertise">{formatStatus('En cours d’expertise')}</option>
            <option value="Informations complémentaires demandées">{formatStatus('Informations complémentaires demandées')}</option>
            <option value="Acceptée">{formatStatus('Acceptée')}</option>
            <option value="Refusée">{formatStatus('Refusée')}</option>
            <option value="Dossier clôturé">{formatStatus('Dossier clôturé')}</option>
          </select>
        </div>
      </div>

      {/* Claims List */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          {t('loading')}
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-3">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('empNoClaims')}</h3>
          <p className="text-xs text-slate-500">
            {t('empNoClaimsDesc')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              onClick={() => onSelectClaim(claim.id)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-black text-indigo-600 dark:text-indigo-400 text-base">
                    {claim.claim_number}
                  </span>
                  <StatusBadge status={claim.status} size="sm" />
                </div>

                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t('insured')} : {claim.user_nom} {claim.user_prenom} ({claim.user_telephone})
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {claim.incident_date} {t('atTime')} {claim.incident_time}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {claim.incident_location}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800 justify-between md:justify-end">
                <div className="text-right rtl:text-left text-xs text-slate-400">
                  <div>{claim.files_count || 0} {t('filesAttached')}</div>
                  <div>{claim.notes_count || 0} {t('notesObservations')}</div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectClaim(claim.id);
                  }}
                  className="px-4 py-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 group-hover:bg-indigo-600 group-hover:text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  {t('empProcessBtn')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

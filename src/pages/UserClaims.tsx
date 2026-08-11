import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Claim } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { useLanguage } from '../context/LanguageContext';
import { FileText, Search, Plus, Calendar, MapPin, Eye, Car } from 'lucide-react';

interface Props {
  onSelectClaim: (claimId: string) => void;
  onNavigateNewClaim: () => void;
}

export const UserClaims: React.FC<Props> = ({ onSelectClaim, onNavigateNewClaim }) => {
  const { t, formatStatus } = useLanguage();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const data = await api.getClaims({ search, status: statusFilter });
      setClaims(data);
    } catch (err) {
      console.error('Erreur chargement sinistres:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchClaims();
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-7 h-7 text-blue-600" />
            {t('myClaimsTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {t('myClaimsSubtitle')}
          </p>
        </div>

        <button
          onClick={onNavigateNewClaim}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          {t('navNewClaim')}
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl"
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

      {/* Claims list */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">
          {t('loading')}
        </div>
      ) : claims.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center space-y-4">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('noClaimsFound')}</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {t('noClaimsDesc')}
          </p>
          <button
            onClick={onNavigateNewClaim}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow"
          >
            {t('navNewClaim')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              onClick={() => onSelectClaim(claim.id)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-black text-blue-600 dark:text-blue-400 text-base">
                    {claim.claim_number}
                  </span>
                  <StatusBadge status={claim.status} size="sm" />
                </div>

                <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Car className="w-4 h-4 text-slate-400" />
                  <span>{claim.vehicle_summary || 'Véhicule Assuré'}</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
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
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-600 group-hover:text-white text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Eye className="w-4 h-4" />
                  {t('detailsBtn')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

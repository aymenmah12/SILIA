import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { Claim, AdminUserItem, EmployeeAccount, AdminStats, ClaimStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import {
  Users,
  UserCheck,
  FileText,
  BarChart3,
  Search,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  UserPlus,
  ShieldAlert,
  Edit2,
  X,
} from 'lucide-react';

interface Props {
  onSelectClaim: (claimId: string) => void;
}

export const AdminSpace: React.FC<Props> = ({ onSelectClaim }) => {
  const { user } = useAuth();
  const { t, formatStatus } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<'stats' | 'claims' | 'users' | 'employees'>('stats');

  // Stats Data
  const [stats, setStats] = useState<AdminStats | null>(null);

  // Claims Data
  const [claims, setClaims] = useState<Claim[]>([]);
  const [claimSearch, setClaimSearch] = useState('');
  const [claimStatusFilter, setClaimStatusFilter] = useState('ALL');

  // Users Data
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [userSearch, setUserSearch] = useState('');

  // Employees Data
  const [employees, setEmployees] = useState<EmployeeAccount[]>([]);
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<EmployeeAccount | null>(null);

  // New/Edit Employee Form
  const [empForm, setEmpForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    password: '',
    matricule: '',
    role_description: 'Gestionnaire de sinistres',
    can_view_all: false,
    can_edit_status: true,
    can_add_notes: true,
  });

  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      const data = await api.getAdminStats();
      setStats(data);
    } catch (err) {
      console.error('Fetch admin stats error:', err);
    }
  };

  const fetchClaims = async () => {
    try {
      const data = await api.getClaims({ search: claimSearch, status: claimStatusFilter });
      setClaims(data);
    } catch (err) {
      console.error('Fetch admin claims error:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await api.getAdminUsers(userSearch);
      setUsers(data);
    } catch (err) {
      console.error('Fetch admin users error:', err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const data = await api.getAdminEmployees();
      setEmployees(data);
    } catch (err) {
      console.error('Fetch admin employees error:', err);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      if (activeSubTab === 'stats') fetchStats();
      if (activeSubTab === 'claims') fetchClaims();
      if (activeSubTab === 'users') fetchUsers();
      if (activeSubTab === 'employees') fetchEmployees();
    }
  }, [activeSubTab, claimStatusFilter]);

  if (user?.role !== 'ADMIN') return null;

  // Toggle user active status
  const handleToggleUserStatus = async (userId: string, currentActive: boolean) => {
    try {
      await api.toggleUserStatus(userId, !currentActive);
      await fetchUsers();
    } catch (err: any) {
      alert(err.message || t('error'));
    }
  };

  // Delete user account
  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer définitivement cet utilisateur ?')) return;
    try {
      await api.deleteUser(userId);
      await fetchUsers();
    } catch (err: any) {
      alert(err.message || t('error'));
    }
  };

  // Open modal for new employee
  const openNewEmpModal = () => {
    setEditingEmp(null);
    setEmpForm({
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      password: '',
      matricule: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      role_description: 'Gestionnaire de sinistres',
      can_view_all: false,
      can_edit_status: true,
      can_add_notes: true,
    });
    setActionError(null);
    setEmpModalOpen(true);
  };

  // Open modal for editing existing employee
  const openEditEmpModal = (emp: EmployeeAccount) => {
    setEditingEmp(emp);
    setEmpForm({
      nom: emp.nom,
      prenom: emp.prenom,
      email: emp.email,
      telephone: emp.telephone,
      password: '',
      matricule: emp.matricule,
      role_description: emp.role_description,
      can_view_all: emp.can_view_all,
      can_edit_status: emp.can_edit_status,
      can_add_notes: emp.can_add_notes,
    });
    setActionError(null);
    setEmpModalOpen(true);
  };

  // Handle Save Employee
  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    setLoading(true);

    try {
      if (editingEmp) {
        await api.updateEmployee(editingEmp.id, empForm);
      } else {
        await api.createEmployee(empForm);
      }
      setEmpModalOpen(false);
      await fetchEmployees();
    } catch (err: any) {
      setActionError(err.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  // Delete Employee
  const handleDeleteEmployee = async (empId: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet employé ?')) return;
    try {
      await api.deleteEmployee(empId);
      await fetchEmployees();
    } catch (err: any) {
      alert(err.message || t('error'));
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 rounded-3xl border border-red-900/50 shadow-xl space-y-2">
        <div className="flex items-center gap-2 text-red-400 font-semibold text-xs uppercase tracking-wider">
          <ShieldAlert className="w-4 h-4" /> {t('adminHeaderBadge')}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-serif text-white">
          {t('adminSpaceTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300">
          {t('adminSpaceDesc')}
        </p>
      </div>

      {/* Sub Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('stats')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'stats'
              ? 'bg-red-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> {t('adminTabStats')}
        </button>

        <button
          onClick={() => setActiveSubTab('claims')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'claims'
              ? 'bg-red-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" /> {t('adminTabClaims')}
        </button>

        <button
          onClick={() => setActiveSubTab('users')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'users'
              ? 'bg-red-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" /> {t('adminTabUsers')}
        </button>

        <button
          onClick={() => setActiveSubTab('employees')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap ${
            activeSubTab === 'employees'
              ? 'bg-red-600 text-white shadow'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" /> {t('adminTabEmployees')}
        </button>
      </div>

      {/* SUB-TAB 1: STATS & OVERVIEW */}
      {activeSubTab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="text-xs font-semibold text-slate-500">{t('adminTotalClaims')}</div>
              <div className="text-3xl font-black font-serif text-blue-600 dark:text-blue-400">
                {stats?.total_claims || 0}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="text-xs font-semibold text-slate-500">{t('adminTotalUsers')}</div>
              <div className="text-3xl font-black font-serif text-emerald-600 dark:text-emerald-400">
                {stats?.total_users || 0}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
              <div className="text-xs font-semibold text-slate-500">{t('adminTotalEmployees')}</div>
              <div className="text-3xl font-black font-serif text-indigo-600 dark:text-indigo-400">
                {stats?.total_employees || 0}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              {t('adminStatusBreakdown')}
            </h3>

            {!stats?.status_breakdown || stats.status_breakdown.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Aucune donnée disponible.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {stats.status_breakdown.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2"
                  >
                    <StatusBadge status={item.status as ClaimStatus} size="sm" />
                    <div className="text-xl font-bold text-slate-900 dark:text-white">
                      {item.count} <span className="text-xs font-normal text-slate-500">{t('filesAttached')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: CLAIMS MANAGEMENT */}
      {activeSubTab === 'claims' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchClaims();
              }}
              className="flex-1 flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3" />
                <input
                  type="text"
                  value={claimSearch}
                  onChange={(e) => setClaimSearch(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-xs rounded-xl"
              >
                {t('filterBtn')}
              </button>
            </form>

            <div className="w-full md:w-64">
              <select
                value={claimStatusFilter}
                onChange={(e) => setClaimStatusFilter(e.target.value)}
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

          <div className="space-y-3">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-red-600 dark:text-red-400 text-sm">
                      {claim.claim_number}
                    </span>
                    <StatusBadge status={claim.status} size="sm" />
                  </div>
                  <div className="text-xs text-slate-800 dark:text-slate-200 font-semibold">
                    {t('insured')} : {claim.user_nom} {claim.user_prenom} ({claim.user_email})
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Lieu: {claim.incident_location} • Attribué à: <span className="text-indigo-400 font-medium">{claim.emp_prenom ? `${claim.emp_prenom} ${claim.emp_nom}` : 'Non attribué'}</span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectClaim(claim.id)}
                  className="px-4 py-2 bg-slate-900 text-white hover:bg-red-600 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <Eye className="w-4 h-4" /> {t('detailsBtn')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: USERS MANAGEMENT */}
      {activeSubTab === 'users' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchUsers();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 rtl:right-3 rtl:left-auto top-3" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full pl-9 pr-3 rtl:pr-9 rtl:pl-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-red-600 text-white font-semibold text-xs rounded-xl"
            >
              {t('filterBtn')}
            </button>
          </form>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left rtl:text-right text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-3">{t('insured')}</th>
                    <th className="p-3">Email & Tél</th>
                    <th className="p-3">{t('registerAddress')}</th>
                    <th className="p-3">{t('navMyClaims')}</th>
                    <th className="p-3">Statut</th>
                    <th className="p-3 text-right rtl:text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        {u.prenom} {u.nom}
                      </td>
                      <td className="p-3">
                        <div>{u.email}</div>
                        <div className="text-[10px] text-slate-400">{u.telephone}</div>
                      </td>
                      <td className="p-3 max-w-[150px] truncate">{u.adresse}</td>
                      <td className="p-3 font-semibold text-blue-600 dark:text-blue-400">
                        {u.claims_count || 0} dossier(s)
                      </td>
                      <td className="p-3">
                        {u.is_active ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            <CheckCircle className="w-3 h-3" /> Actif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                            <XCircle className="w-3 h-3" /> Désactivé
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right rtl:text-left space-x-2 rtl:space-x-reverse">
                        <button
                          onClick={() => handleToggleUserStatus(u.id, u.is_active)}
                          className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-semibold rounded-lg"
                        >
                          {u.is_active ? 'Désactiver' : 'Activer'}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1 text-slate-400 hover:text-red-500 rounded"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: EMPLOYEES MANAGEMENT */}
      {activeSubTab === 'employees' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
              {t('adminEmpTeam')} ({employees.length})
            </h3>
            <button
              onClick={openNewEmpModal}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" /> {t('adminCreateEmpBtn')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {employees.map((emp) => (
              <div
                key={emp.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white">
                      {emp.prenom} {emp.nom}
                    </h4>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                      {t('empMatricule')} : {emp.matricule} • {emp.role_description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditEmpModal(emp)}
                      className="p-1.5 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteEmployee(emp.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <div>Email : <strong className="text-slate-800 dark:text-slate-200">{emp.email}</strong></div>
                  <div>Tél : <strong className="text-slate-800 dark:text-slate-200">{emp.telephone}</strong></div>
                  <div>Dossiers attribués : <strong className="text-blue-600 dark:text-blue-400">{emp.assigned_claims_count || 0}</strong></div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1 text-[10px]">
                  <span className={`px-2 py-0.5 rounded font-semibold ${emp.can_view_all ? 'bg-indigo-100 text-indigo-800' : 'bg-slate-100 text-slate-600'}`}>
                    {emp.can_view_all ? t('empPermGlobal') : t('empPermAssignedOnly')}
                  </span>
                  <span className={`px-2 py-0.5 rounded font-semibold ${emp.can_edit_status ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                    {t('empPermEditStatus')}
                  </span>
                  <span className={`px-2 py-0.5 rounded font-semibold ${emp.can_add_notes ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-600'}`}>
                    {t('empPermAddNotes')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE / EDIT EMPLOYEE MODAL */}
      {empModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white rounded-3xl max-w-lg w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-bold font-serif flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-indigo-600" />
                {editingEmp ? 'Modifier l’employé' : t('adminCreateEmpBtn')}
              </h3>
              <button onClick={() => setEmpModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                {actionError}
              </div>
            )}

            <form onSubmit={handleSaveEmployee} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{t('registerNom')} *</label>
                  <input
                    type="text"
                    required
                    value={empForm.nom}
                    onChange={(e) => setEmpForm({ ...empForm, nom: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{t('registerPrenom')} *</label>
                  <input
                    type="text"
                    required
                    value={empForm.prenom}
                    onChange={(e) => setEmpForm({ ...empForm, prenom: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{t('registerEmail')} *</label>
                  <input
                    type="email"
                    required
                    value={empForm.email}
                    onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{t('registerPhone')} *</label>
                  <input
                    type="tel"
                    required
                    value={empForm.telephone}
                    onChange={(e) => setEmpForm({ ...empForm, telephone: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{t('empMatricule')} *</label>
                  <input
                    type="text"
                    required
                    value={empForm.matricule}
                    onChange={(e) => setEmpForm({ ...empForm, matricule: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Intitulé de poste</label>
                  <input
                    type="text"
                    value={empForm.role_description}
                    onChange={(e) => setEmpForm({ ...empForm, role_description: e.target.value })}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  {t('registerPassword')} {editingEmp ? '(Laisser vide si inchangé)' : '*'}
                </label>
                <input
                  type="password"
                  required={!editingEmp}
                  value={empForm.password}
                  onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="font-bold block">Permissions Employé :</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={empForm.can_view_all}
                    onChange={(e) => setEmpForm({ ...empForm, can_view_all: e.target.checked })}
                  />
                  <span>{t('empPermGlobal')}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={empForm.can_edit_status}
                    onChange={(e) => setEmpForm({ ...empForm, can_edit_status: e.target.checked })}
                  />
                  <span>{t('empPermEditStatus')}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={empForm.can_add_notes}
                    onChange={(e) => setEmpForm({ ...empForm, can_add_notes: e.target.checked })}
                  />
                  <span>{t('empPermAddNotes')}</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEmpModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-500"
                >
                  {loading ? t('loading') : t('profileSaveBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

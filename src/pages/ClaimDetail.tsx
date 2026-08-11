import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import { Claim, ClaimStatus, EmployeeAccount } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import {
  FileText,
  Car,
  User,
  Calendar,
  MapPin,
  Clock,
  ShieldCheck,
  MessageSquare,
  History,
  Upload,
  Download,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
  UserCheck,
  Send,
  Eye,
  X,
  FileCheck,
} from 'lucide-react';

interface Props {
  claimId: string;
  onBack: () => void;
}

export const ClaimDetail: React.FC<Props> = ({ claimId, onBack }) => {
  const { user } = useAuth();
  const { t, formatStatus } = useLanguage();

  const [claim, setClaim] = useState<Claim | null>(null);
  const [employees, setEmployees] = useState<EmployeeAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Status Change State
  const [selectedStatus, setSelectedStatus] = useState<ClaimStatus>('Déclaration envoyée');
  const [statusComment, setStatusComment] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);

  // Employee Assignment State
  const [assignedEmpId, setAssignedEmpId] = useState<string>('');
  const [assigning, setAssigning] = useState(false);

  // New Note State
  const [newNote, setNewNote] = useState('');
  const [notePosting, setNotePosting] = useState(false);

  // Image Modal Preview State
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Additional File Upload State
  const [additionalFiles, setAdditionalFiles] = useState<File[]>([]);
  const [uploadingExtra, setUploadingExtra] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getClaimDetail(claimId);
      setClaim(data);
      setSelectedStatus(data.status);
      setAssignedEmpId(data.assigned_employee_id || '');

      // If admin, load list of employees for assignment dropdown
      if (user?.role === 'ADMIN') {
        const empList = await api.getAdminEmployees();
        setEmployees(empList.filter((e) => e.is_active));
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors du chargement du dossier.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [claimId]);

  const handleStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim) return;

    setStatusUpdating(true);
    try {
      await api.updateClaimStatus(claim.id, selectedStatus, statusComment);
      setStatusComment('');
      await fetchDetail();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la mise à jour du statut.');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleAssignEmployee = async (empId: string) => {
    if (!claim) return;
    setAssigning(true);
    try {
      await api.assignClaim(claim.id, empId || null);
      setAssignedEmpId(empId);
      await fetchDetail();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l’attribution.');
    } finally {
      setAssigning(false);
    }
  };

  const handlePostNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claim || !newNote.trim()) return;

    setNotePosting(true);
    try {
      await api.addClaimNote(claim.id, newNote.trim());
      setNewNote('');
      await fetchDetail();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l’ajout de l’observation.');
    } finally {
      setNotePosting(false);
    }
  };

  const handleExtraUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !claim) return;

    setUploadingExtra(true);
    try {
      const uploaded = await api.uploadFiles(Array.from(files));
      const formatted = uploaded.files.map((f) => ({
        category: 'DOCUMENTS',
        file_name: f.file_name,
        file_path: f.file_path,
        mime_type: f.mime_type,
        file_size: f.file_size,
      }));
      await api.addClaimFiles(claim.id, formatted);
      await fetchDetail();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l’ajout des pièces jointes.');
    } finally {
      setUploadingExtra(false);
      e.target.value = '';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16 text-slate-500 font-medium">
        {t('loading')}
      </div>
    );
  }

  if (error || !claim) {
    return (
      <div className="space-y-4 max-w-xl mx-auto text-center py-12">
        <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-sm border border-red-200">
          {error || 'Sinistre introuvable.'}
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-slate-800 text-white text-xs font-bold rounded-xl"
        >
          {t('back')}
        </button>
      </div>
    );
  }

  const vehicle1 = claim.vehicles?.find((v) => v.vehicle_type === 'VEHICLE_1_INSURED');
  const vehicle2 = claim.vehicles?.find((v) => v.vehicle_type === 'VEHICLE_2_THIRD_PARTY');
  const thirdParty = claim.participants?.[0];

  const allStatuses: ClaimStatus[] = [
    'Déclaration envoyée',
    'En cours de traitement',
    'En cours d’expertise',
    'Informations complémentaires demandées',
    'Acceptée',
    'Refusée',
    'Dossier clôturé',
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* Header Bar */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> {t('back')}
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-800 pt-4">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold">{t('detailTitle')}</div>
            <h1 className="text-3xl font-black font-mono text-blue-400 tracking-wider">
              {claim.claim_number}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={claim.status} size="lg" />
          </div>
        </div>
      </div>

      {/* Admin / Employee Actions Panel */}
      {(user?.role === 'ADMIN' || user?.role === 'EMPLOYEE') && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-md space-y-6">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            {t('empTitle')} ({user.role === 'ADMIN' ? t('roleAdmin') : t('roleEmployee')})
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status Updater */}
            <form onSubmit={handleStatusChange} className="space-y-3">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t('empChangeStatus')}
              </label>
              <select
                value={selectedStatus}
                onChange={(e: any) => setSelectedStatus(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
              >
                {allStatuses.map((st) => (
                  <option key={st} value={st}>
                    {formatStatus(st)}
                  </option>
                ))}
              </select>

              <textarea
                rows={2}
                value={statusComment}
                onChange={(e) => setStatusComment(e.target.value)}
                placeholder="Commentaire..."
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
              />

              <button
                type="submit"
                disabled={statusUpdating}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow transition-colors cursor-pointer"
              >
                {statusUpdating ? t('loading') : t('empChangeStatus')}
              </button>
            </form>

            {/* Employee Assignment (Admin only) */}
            {user?.role === 'ADMIN' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {t('detailAssignedEmp')}
                </label>
                <select
                  value={assignedEmpId}
                  onChange={(e) => handleAssignEmployee(e.target.value)}
                  disabled={assigning}
                  className="w-full py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="">-- {t('detailNotAssigned')} --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.prenom} {emp.nom} ({emp.matricule} - {emp.role_description})
                    </option>
                  ))}
                </select>

                <div className="text-xs text-slate-500">
                  {t('detailAssignedEmp')} :{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {claim.emp_prenom ? `${claim.emp_prenom} ${claim.emp_nom}` : t('detailNotAssigned')}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Grid Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ASSURÉ INFO */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <User className="w-4 h-4 text-blue-600" />
            {t('detailInsuredInfo')}
          </h3>
          <div className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
            <div><span className="text-slate-400">{t('name')} :</span> <strong className="text-slate-900 dark:text-white">{claim.user_nom} {claim.user_prenom}</strong></div>
            <div><span className="text-slate-400">{t('email')} :</span> {claim.user_email}</div>
            <div><span className="text-slate-400">{t('phone')} :</span> {claim.user_telephone}</div>
            <div><span className="text-slate-400">{t('address')} :</span> {claim.user_adresse}</div>
          </div>
        </div>

        {/* VÉHICULE 1 INFO */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Car className="w-4 h-4 text-blue-600" />
            {t('detailVehicle1')}
          </h3>
          {vehicle1 ? (
            <div className="text-xs space-y-1.5 text-slate-700 dark:text-slate-300">
              <div><span className="text-slate-400">{t('vehicleBrand')} & {t('vehicleModel')} :</span> <strong className="text-slate-900 dark:text-white">{vehicle1.brand} {vehicle1.model}</strong></div>
              <div><span className="text-slate-400">{t('licensePlate')} :</span> <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-blue-600 dark:text-blue-400 font-bold">{vehicle1.license_plate}</span></div>
              <div><span className="text-slate-400">{t('year')} & {t('color')} :</span> {vehicle1.year} {vehicle1.color ? `(${vehicle1.color})` : ''}</div>
              <div><span className="text-slate-400">{t('insuranceContract')} :</span> {vehicle1.insurance_contract_number} ({vehicle1.insurance_company})</div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">{t('noClaims')}</p>
          )}
        </div>
      </div>

      {/* VÉHICULE 2 / TIERS (If present) */}
      {(vehicle2 || thirdParty) && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <UserCheck className="w-4 h-4 text-indigo-600" />
            {t('detailVehicle2')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {thirdParty && (
              <div className="space-y-1">
                <div><span className="text-slate-400">{t('name')} :</span> <strong className="text-slate-900 dark:text-white">{thirdParty.full_name}</strong></div>
                <div><span className="text-slate-400">{t('phone')} :</span> {thirdParty.phone}</div>
                <div><span className="text-slate-400">{t('address')} :</span> {thirdParty.address}</div>
              </div>
            )}
            {vehicle2 && (
              <div className="space-y-1">
                <div><span className="text-slate-400">{t('detailVehicle2')} :</span> {vehicle2.brand} {vehicle2.model} ({vehicle2.license_plate})</div>
                <div><span className="text-slate-400">{t('insuranceCompany')} :</span> {vehicle2.insurance_company} - N° {vehicle2.insurance_contract_number}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACCIDENT DETAILS */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <Calendar className="w-4 h-4 text-purple-600" />
          {t('detailAccidentDetails')}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div><span className="text-slate-400 block">{t('incidentDate')} & {t('incidentTime')} :</span> <strong className="text-slate-900 dark:text-white">{claim.incident_date} {claim.incident_time}</strong></div>
          <div className="md:col-span-2"><span className="text-slate-400 block">{t('incidentLocation')} :</span> <strong className="text-slate-900 dark:text-white">{claim.incident_location}</strong></div>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <span className="text-slate-400 font-semibold block mb-1">{t('incidentDescription')} :</span>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed">
              {claim.incident_description}
            </div>
          </div>

          <div>
            <span className="text-slate-400 font-semibold block mb-1">{t('circumstances')} :</span>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed">
              {claim.circumstances}
            </div>
          </div>

          <div>
            <span className="text-slate-400 font-semibold block mb-1">{t('damagesObserved')} :</span>
            <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed">
              {claim.damages_observed}
            </div>
          </div>

          {claim.witnesses && (
            <div>
              <span className="text-slate-400 font-semibold block mb-1">{t('witnesses')} :</span>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                {claim.witnesses}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FILES & PHOTOS GALLERY */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Upload className="w-4 h-4 text-emerald-600" />
            {t('photosAndDocs')} ({claim.files?.length || 0})
          </h3>

          <label className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            {uploadingExtra ? t('loading') : t('uploadPhotos')}
            <input
              type="file"
              multiple
              onChange={handleExtraUpload}
              disabled={uploadingExtra}
              className="hidden"
            />
          </label>
        </div>

        {!claim.files || claim.files.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-4 text-center">
            {t('noClaims')}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {claim.files.map((file) => {
              const isImage = file.mime_type.startsWith('image/');
              return (
                <div
                  key={file.id}
                  className="group relative bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col p-2 text-xs"
                >
                  <div className="h-28 w-full bg-slate-200 dark:bg-slate-800 rounded-xl overflow-hidden flex items-center justify-center relative">
                    {isImage ? (
                      <img
                        src={file.file_path}
                        alt={file.file_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <FileCheck className="w-8 h-8 text-slate-400" />
                    )}
                    <button
                      onClick={() => setPreviewImage(file.file_path)}
                      className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                    >
                      <Eye className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="mt-2 truncate font-medium text-slate-900 dark:text-white">
                    {file.file_name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {file.category}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* OBSERVATIONS & NOTES FEED */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <MessageSquare className="w-4 h-4 text-blue-600" />
          {t('observationsFeed')}
        </h3>

        {/* Post new note */}
        <form onSubmit={handlePostNote} className="space-y-2">
          <textarea
            rows={2}
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="..."
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={notePosting || !newNote.trim()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 rtl:rotate-180" />
            {notePosting ? t('loading') : t('addNote')}
          </button>
        </form>

        {/* Notes list */}
        {!claim.notes || claim.notes.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-2">
            {t('noClaims')}
          </p>
        ) : (
          <div className="space-y-3 pt-2">
            {claim.notes.map((note) => (
              <div
                key={note.id}
                className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs space-y-1"
              >
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-slate-900 dark:text-white flex items-center gap-1.5">
                    {note.author_name}
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                        note.author_type === 'ADMIN'
                          ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                          : note.author_type === 'EMPLOYEE'
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}
                    >
                      {note.author_type === 'ADMIN' ? t('roleAdmin') : note.author_type === 'EMPLOYEE' ? t('roleEmployee') : t('userSpace')}
                    </span>
                  </span>
                  <span className="text-slate-400 text-[10px]">{note.created_at}</span>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {note.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* STATUS HISTORY TIMELINE */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <History className="w-4 h-4 text-purple-600" />
          {t('statusHistory')}
        </h3>

        {!claim.history || claim.history.length === 0 ? (
          <p className="text-xs text-slate-400 italic">{t('noClaims')}</p>
        ) : (
          <div className="space-y-3 relative pl-4 rtl:pl-0 rtl:pr-4 border-l-2 rtl:border-l-0 rtl:border-r-2 border-slate-200 dark:border-slate-800">
            {claim.history.map((item) => (
              <div key={item.id} className="relative space-y-1">
                <div className="absolute -left-[21px] rtl:-right-[21px] top-1 w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-white dark:border-slate-900" />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatStatus(item.new_status)}
                  </span>
                  <span className="text-[10px] text-slate-400">{item.created_at}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  {item.changed_by_name} ({item.changed_by_type})
                </div>
                {item.comment && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                    "{item.comment}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-10 right-0 p-2 text-white hover:text-slate-300"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImage}
              alt="Aperçu"
              className="w-full h-auto max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

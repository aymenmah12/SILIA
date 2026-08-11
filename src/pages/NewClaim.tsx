import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../lib/api';
import {
  Car,
  User,
  Calendar,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  Trash2,
  Send,
  Users,
} from 'lucide-react';

interface Props {
  onSuccess: (claimId: string) => void;
}

interface UploadedFileItem {
  category: 'PHOTOS_VEHICLE_1' | 'PHOTOS_VEHICLE_2' | 'PHOTOS_ACCIDENT' | 'DOCUMENTS';
  file_name: string;
  file_path: string;
  mime_type: string;
  file_size: number;
}

export const NewClaim: React.FC<Props> = ({ onSuccess }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  // Assuré (pre-filled from user profile)
  const [assureData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    telephone: user?.telephone || '',
    email: user?.email || '',
    adresse: user?.adresse || '',
  });

  // Véhicule 1 (Assuré)
  const [v1Data, setV1Data] = useState({
    brand: '',
    model: '',
    license_plate: '',
    year: new Date().getFullYear().toString(),
    color: '',
    insurance_contract_number: '',
    insurance_company: 'SILIA Assurances',
  });

  // Véhicule 2 / Tiers (Optionnel)
  const [hasThirdParty, setHasThirdParty] = useState(false);
  const [v2Data, setV2Data] = useState({
    full_name: '',
    phone: '',
    address: '',
    brand: '',
    model: '',
    license_plate: '',
    year: '2020',
    insurance_company: '',
    insurance_contract_number: '',
  });

  // Accident
  const [accidentData, setAccidentData] = useState({
    incident_date: new Date().toISOString().split('T')[0],
    incident_time: '14:30',
    incident_location: '',
    incident_description: '',
    circumstances: '',
    damages_observed: '',
    witnesses: '',
  });

  // Attached files list
  const [fileList, setFileList] = useState<UploadedFileItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState<
    'PHOTOS_VEHICLE_1' | 'PHOTOS_VEHICLE_2' | 'PHOTOS_ACCIDENT' | 'DOCUMENTS'
  >('PHOTOS_ACCIDENT');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const res = await api.uploadFiles(Array.from(files));
      const newItems: UploadedFileItem[] = res.files.map((f) => ({
        category: uploadCategory,
        file_name: f.file_name,
        file_path: f.file_path,
        mime_type: f.mime_type,
        file_size: f.file_size,
      }));

      setFileList((prev) => [...prev, ...newItems]);
    } catch (err: any) {
      setError(err.message || 'Erreur lors du téléversement du fichier.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeFile = (index: number) => {
    setFileList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        // Véhicule 1
        v1_brand: v1Data.brand,
        v1_model: v1Data.model,
        v1_license_plate: v1Data.license_plate,
        v1_year: v1Data.year,
        v1_color: v1Data.color,
        v1_insurance_contract_number: v1Data.insurance_contract_number,
        v1_insurance_company: v1Data.insurance_company,

        // Véhicule 2 / Tiers
        ...(hasThirdParty
          ? {
              v2_full_name: v2Data.full_name,
              v2_phone: v2Data.phone,
              v2_address: v2Data.address,
              v2_brand: v2Data.brand,
              v2_model: v2Data.model,
              v2_license_plate: v2Data.license_plate,
              v2_year: v2Data.year,
              v2_insurance_company: v2Data.insurance_company,
              v2_insurance_contract_number: v2Data.insurance_contract_number,
            }
          : {}),

        // Accident
        ...accidentData,

        // Files
        files: fileList,
      };

      const res = await api.createClaim(payload);
      onSuccess(res.claim_id);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l’envoi de la déclaration.');
    } finally {
      setLoading(false);
    }
  };

  const categoryLabels = {
    PHOTOS_VEHICLE_1: 'Photos Véhicule Assuré',
    PHOTOS_VEHICLE_2: 'Photos Véhicule Tiers',
    PHOTOS_ACCIDENT: 'Photos de l’Accident',
    DOCUMENTS: 'Documents Complémentaires',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-2">
        <h1 className="text-2xl sm:text-3xl font-black font-serif flex items-center gap-3">
          <Car className="w-8 h-8 text-blue-500" />
          {t('claimFormTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300">
          {t('claimFormDesc')}
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl text-xs sm:text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SECTION 1: ASSURÉ */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
            <User className="w-5 h-5 text-blue-600" />
            1. {t('claimSecAssure')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div>
              <span className="text-slate-500 block text-xs">{t('registerNom')} & {t('registerPrenom')}</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {assureData.nom} {assureData.prenom}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">{t('registerPhone')}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{assureData.telephone}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">{t('registerEmail')}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{assureData.email}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-xs">{t('registerAddress')}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{assureData.adresse}</span>
            </div>
          </div>
        </div>

        {/* SECTION 2: VÉHICULE 1 (ASSURÉ) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
            <Car className="w-5 h-5 text-blue-600" />
            2. {t('claimSecV1')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimBrand')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={v1Data.brand}
                onChange={(e) => setV1Data({ ...v1Data, brand: e.target.value })}
                placeholder="ex: Peugeot"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimModel')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={v1Data.model}
                onChange={(e) => setV1Data({ ...v1Data, model: e.target.value })}
                placeholder="ex: 308"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimPlate')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={v1Data.license_plate}
                onChange={(e) => setV1Data({ ...v1Data, license_plate: e.target.value })}
                placeholder="ex: AB-123-CD"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white uppercase font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimYear')} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={v1Data.year}
                onChange={(e) => setV1Data({ ...v1Data, year: e.target.value })}
                placeholder="ex: 2022"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimColor')}
              </label>
              <input
                type="text"
                value={v1Data.color}
                onChange={(e) => setV1Data({ ...v1Data, color: e.target.value })}
                placeholder="ex: Noir métalleux"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimContractNum')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={v1Data.insurance_contract_number}
                onChange={(e) => setV1Data({ ...v1Data, insurance_contract_number: e.target.value })}
                placeholder="ex: CTR-98765432"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: VÉHICULE 2 / TIERS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
              <Users className="w-5 h-5 text-indigo-600" />
              3. {t('claimSecV2')}
            </h2>
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={hasThirdParty}
                onChange={(e) => setHasThirdParty(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              {t('claimHasTiers')}
            </label>
          </div>

          {hasThirdParty ? (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimTiersName')}
                  </label>
                  <input
                    type="text"
                    value={v2Data.full_name}
                    onChange={(e) => setV2Data({ ...v2Data, full_name: e.target.value })}
                    placeholder="ex: Martin Paul"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimTiersPhone')}
                  </label>
                  <input
                    type="tel"
                    value={v2Data.phone}
                    onChange={(e) => setV2Data({ ...v2Data, phone: e.target.value })}
                    placeholder="06 99 88 77 66"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimTiersAddress')}
                  </label>
                  <input
                    type="text"
                    value={v2Data.address}
                    onChange={(e) => setV2Data({ ...v2Data, address: e.target.value })}
                    placeholder="Alger"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimBrand')} (Véhicule 2)
                  </label>
                  <input
                    type="text"
                    value={v2Data.brand}
                    onChange={(e) => setV2Data({ ...v2Data, brand: e.target.value })}
                    placeholder="ex: Renault"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimModel')} (Véhicule 2)
                  </label>
                  <input
                    type="text"
                    value={v2Data.model}
                    onChange={(e) => setV2Data({ ...v2Data, model: e.target.value })}
                    placeholder="ex: Clio IV"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimPlate')} (Véhicule 2)
                  </label>
                  <input
                    type="text"
                    value={v2Data.license_plate}
                    onChange={(e) => setV2Data({ ...v2Data, license_plate: e.target.value })}
                    placeholder="ex: XY-987-ZT"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimInsuranceCompany')}
                  </label>
                  <input
                    type="text"
                    value={v2Data.insurance_company}
                    onChange={(e) => setV2Data({ ...v2Data, insurance_company: e.target.value })}
                    placeholder="ex: AXA / SAA"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t('claimContractNum')} (Tiers)
                  </label>
                  <input
                    type="text"
                    value={v2Data.insurance_contract_number}
                    onChange={(e) => setV2Data({ ...v2Data, insurance_contract_number: e.target.value })}
                    placeholder="ex: AXA-554433"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              {t('claimCheckTiersNote')}
            </p>
          )}
        </div>

        {/* SECTION 4: ACCIDENT */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
            <Calendar className="w-5 h-5 text-purple-600" />
            4. {t('claimSecAccident')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimDate')} <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={accidentData.incident_date}
                onChange={(e) => setAccidentData({ ...accidentData, incident_date: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t('claimTime')} <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                required
                value={accidentData.incident_time}
                onChange={(e) => setAccidentData({ ...accidentData, incident_time: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('claimLocation')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={accidentData.incident_location}
              onChange={(e) => setAccidentData({ ...accidentData, incident_location: e.target.value })}
              placeholder="ex: Alger Centre"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('claimDescription')} <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={accidentData.incident_description}
              onChange={(e) => setAccidentData({ ...accidentData, incident_description: e.target.value })}
              placeholder="Résumé clair de ce qui s'est produit..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('claimCircumstances')} <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={accidentData.circumstances}
              onChange={(e) => setAccidentData({ ...accidentData, circumstances: e.target.value })}
              placeholder="Position des véhicules, direction, signalisation, feux de circulation..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('claimDamages')} <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={accidentData.damages_observed}
              onChange={(e) => setAccidentData({ ...accidentData, damages_observed: e.target.value })}
              placeholder="Impact pare-chocs avant, aile droite enfoncée, phare brisé..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {t('claimWitnesses')}
            </label>
            <input
              type="text"
              value={accidentData.witnesses}
              onChange={(e) => setAccidentData({ ...accidentData, witnesses: e.target.value })}
              placeholder="ex: M. Bernard 06 00 11 22 33"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* SECTION 5: PHOTOS & DOCUMENTS */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800 pb-3">
            <Upload className="w-5 h-5 text-emerald-600" />
            5. {t('claimSecPhotos')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Catégorie du fichier à joindre
              </label>
              <select
                value={uploadCategory}
                onChange={(e: any) => setUploadCategory(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-900 dark:text-white"
              >
                <option value="PHOTOS_VEHICLE_1">Photos du Véhicule Assuré (Véhicule 1)</option>
                <option value="PHOTOS_VEHICLE_2">Photos du Véhicule Tiers (Véhicule 2)</option>
                <option value="PHOTOS_ACCIDENT">Photos de l'Accident & Lieu</option>
                <option value="DOCUMENTS">Documents Complémentaires (Constat, Carte Grise...)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Sélectionner un fichier
              </label>
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                disabled={uploading}
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {uploading && (
            <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold animate-pulse">
              Téléversement des fichiers en cours...
            </p>
          )}

          {fileList.length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Fichiers joints au dossier ({fileList.length}) :
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {fileList.map((file, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 overflow-hidden pr-2">
                      <ImageIcon className="w-4 h-4 text-blue-500 shrink-0" />
                      <div>
                        <div className="font-medium text-slate-900 dark:text-white truncate max-w-[180px]">
                          {file.file_name}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {categoryLabels[file.category]}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="text-slate-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || uploading}
          className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-base shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 transition-all transform active:scale-98 disabled:opacity-50 cursor-pointer"
        >
          <Send className="w-5 h-5" />
          {loading ? t('loading') : t('claimSubmitBtn')}
        </button>
      </form>
    </div>
  );
};

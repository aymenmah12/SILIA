import React, { useState } from 'react';
import { X, Copy, Check, Database, Server, Terminal, HardDrive } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DocsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const { t } = useLanguage();

  if (!isOpen) return null;

  const schemaSqlContent = `-- ============================================================
-- SCHÉMA DE BASE DE DONNÉES SQL - SILIA (MySQL / MariaDB / SQLite)
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  telephone VARCHAR(30) NOT NULL,
  adresse TEXT NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  is_active INT DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS employees (
  id VARCHAR(36) PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  telephone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  matricule VARCHAR(50) UNIQUE NOT NULL,
  role_description VARCHAR(100) DEFAULT 'Gestionnaire de sinistres',
  can_view_all INT DEFAULT 0,
  can_edit_status INT DEFAULT 1,
  can_add_notes INT DEFAULT 1,
  is_active INT DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nom VARCHAR(100) DEFAULT 'Administrateur',
  prenom VARCHAR(100) DEFAULT 'SILIA',
  email VARCHAR(150) DEFAULT 'admin@silia.fr',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS claims (
  id VARCHAR(36) PRIMARY KEY,
  claim_number VARCHAR(30) UNIQUE NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'Déclaration envoyée',
  assigned_employee_id VARCHAR(36) NULL,
  incident_date VARCHAR(20) NOT NULL,
  incident_time VARCHAR(10) NOT NULL,
  incident_location TEXT NOT NULL,
  incident_description TEXT NOT NULL,
  circumstances TEXT NOT NULL,
  damages_observed TEXT NOT NULL,
  witnesses TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_employee_id) REFERENCES employees(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(36) PRIMARY KEY,
  claim_id VARCHAR(36) NOT NULL,
  vehicle_type VARCHAR(30) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  model VARCHAR(100) NOT NULL,
  license_plate VARCHAR(50) NOT NULL,
  year INT NOT NULL,
  color VARCHAR(50) NULL,
  insurance_company VARCHAR(100) NULL,
  insurance_contract_number VARCHAR(100) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS claim_participants (
  id VARCHAR(36) PRIMARY KEY,
  claim_id VARCHAR(36) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'TIERS',
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  insurance_company VARCHAR(100) NULL,
  insurance_contract_number VARCHAR(100) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS claim_files (
  id VARCHAR(36) PRIMARY KEY,
  claim_id VARCHAR(36) NOT NULL,
  category VARCHAR(50) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path TEXT NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size INT NOT NULL,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS claim_notes (
  id VARCHAR(36) PRIMARY KEY,
  claim_id VARCHAR(36) NOT NULL,
  author_type VARCHAR(20) NOT NULL,
  author_id VARCHAR(36) NOT NULL,
  author_name VARCHAR(150) NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS claim_status_history (
  id VARCHAR(36) PRIMARY KEY,
  claim_id VARCHAR(36) NOT NULL,
  old_status VARCHAR(60) NULL,
  new_status VARCHAR(60) NOT NULL,
  changed_by_type VARCHAR(20) NOT NULL,
  changed_by_name VARCHAR(150) NOT NULL,
  comment TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
);`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(schemaSqlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-serif">
                {t('docsTitle')}
              </h3>
              <p className="text-xs text-slate-400">
                {t('docsSubtitle')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-300">
          {/* Local setup instructions */}
          <div>
            <h4 className="text-base font-bold text-white flex items-center gap-2 mb-2">
              <Terminal className="w-5 h-5 text-indigo-400" />
              1. Lancement local & Installation
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono">
              <li>npm install</li>
              <li>npm run dev (lance le serveur Express + Vite sur http://localhost:3000)</li>
              <li>npm run build (compile l'application frontend & backend pour la production)</li>
              <li>npm run start (exécute le serveur de production node dist/server.cjs)</li>
            </ol>
          </div>

          {/* MySQL Configuration */}
          <div>
            <h4 className="text-base font-bold text-white flex items-center gap-2 mb-2">
              <HardDrive className="w-5 h-5 text-emerald-400" />
              2. Configuration de MySQL / MariaDB
            </h4>
            <p className="text-xs text-slate-400 mb-2">
              Pour connecter un serveur externe MySQL / MariaDB :
            </p>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs font-mono space-y-2">
              <p>mysql -u root -p</p>
              <p>CREATE DATABASE silia_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;</p>
              <p>USE silia_db;</p>
              <p>SOURCE schema.sql;</p>
            </div>
          </div>

          {/* schema.sql Code Block */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Server className="w-5 h-5 text-purple-400" />
                3. Schéma SQL complet (schema.sql)
              </h4>
              <button
                onClick={copyToClipboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? t('docsCopied') : t('docsCopySql')}
              </button>
            </div>

            <pre className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto max-h-60" dir="ltr">
              {schemaSqlContent}
            </pre>
          </div>

          {/* Deployment info */}
          <div>
            <h4 className="text-base font-bold text-white mb-2">
              4. Déploiement en Production (Cloud Run / VPS / Docker)
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              L'application intègre un serveur Node.js / Express complet. Lors du déploiement, les données sont stockées dans le dossier <code>/data</code> (SQLite haute performance) ou peuvent être reliées à une base MySQL hôte. Les images et pièces jointes sont enregistrées de façon permanente dans <code>/data/uploads</code>.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors"
          >
            {t('docsClose')}
          </button>
        </div>
      </div>
    </div>
  );
};

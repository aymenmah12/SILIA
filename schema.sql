-- ============================================================
-- SCHÉMA DE BASE DE DONNÉES SQL - SILIA
-- Application de gestion des déclarations et suivi des sinistres
-- Compatible MySQL, MariaDB et SQLite
-- ============================================================

-- Table 1: Utilisateurs (Assurés)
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

-- Table 2: Employés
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

-- Table 3: Administrateurs
CREATE TABLE IF NOT EXISTS admin (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nom VARCHAR(100) DEFAULT 'Administrateur',
  prenom VARCHAR(100) DEFAULT 'SILIA',
  email VARCHAR(150) DEFAULT 'admin@silia.fr',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Table 4: Sinistres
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

-- Table 5: Véhicules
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

-- Table 6: Participants Tiers (Accident)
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

-- Table 7: Fichiers & Pièces Jointes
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

-- Table 8: Notes & Observations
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

-- Table 9: Historique des Changements de Statut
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
);

-- Index pour optimiser les recherches
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_claims_user_id ON claims(user_id);
CREATE INDEX IF NOT EXISTS idx_claims_claim_number ON claims(claim_number);
CREATE INDEX IF NOT EXISTS idx_claims_status ON claims(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_claim_id ON vehicles(claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_files_claim_id ON claim_files(claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_notes_claim_id ON claim_notes(claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_history_claim_id ON claim_status_history(claim_id);

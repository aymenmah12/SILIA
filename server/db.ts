import initSqlJs, { Database } from 'sql.js';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const dbPath = path.join(DATA_DIR, 'silia.db');
let db: Database;

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

export const dbRun = async (sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> => {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();

  const changes = db.getRowsModified();

  let lastID = 0;
  try {
    const res = db.exec('SELECT last_insert_rowid() AS id');
    if (res.length > 0 && res[0].values.length > 0) {
      lastID = Number(res[0].values[0][0]) || 0;
    }
  } catch {
    // ignore
  }

  saveDatabase();
  return { lastID, changes };
};

export const dbGet = async <T = any>(sql: string, params: any[] = []): Promise<T | undefined> => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  let row: T | undefined = undefined;
  if (stmt.step()) {
    row = stmt.getAsObject() as T;
  }
  stmt.free();
  return row;
};

export const dbAll = async <T = any>(sql: string, params: any[] = []): Promise<T[]> => {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows: T[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as T);
  }
  stmt.free();
  return rows;
};

export const dbExec = async (sql: string): Promise<void> => {
  db.exec(sql);
  saveDatabase();
};

export async function initDatabase() {
  console.log('📦 Initialisation de la base de données SQLite (sql.js) pour SILIA...');

  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    try {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } catch (e) {
      console.warn('⚠️ Base corrompue ou illisible, réinitialisation :', e);
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys
  await dbExec('PRAGMA foreign_keys = ON;');

  // Tables initialization
  await dbExec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      nom TEXT NOT NULL,
      prenom TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      telephone TEXT NOT NULL,
      adresse TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS employees (
      id TEXT PRIMARY KEY,
      nom TEXT NOT NULL,
      prenom TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      telephone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      matricule TEXT UNIQUE NOT NULL,
      role_description TEXT DEFAULT 'Gestionnaire de sinistres',
      can_view_all INTEGER DEFAULT 0,
      can_edit_status INTEGER DEFAULT 1,
      can_add_notes INTEGER DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admin (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nom TEXT DEFAULT 'Administrateur',
      prenom TEXT DEFAULT 'SILIA',
      email TEXT DEFAULT 'admin@silia.fr',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS claims (
      id TEXT PRIMARY KEY,
      claim_number TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Déclaration envoyée',
      assigned_employee_id TEXT NULL,
      incident_date TEXT NOT NULL,
      incident_time TEXT NOT NULL,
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
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      vehicle_type TEXT NOT NULL,
      brand TEXT NOT NULL,
      model TEXT NOT NULL,
      license_plate TEXT NOT NULL,
      year INTEGER NOT NULL,
      color TEXT NULL,
      insurance_company TEXT NULL,
      insurance_contract_number TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS claim_participants (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'TIERS',
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      insurance_company TEXT NULL,
      insurance_contract_number TEXT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS claim_files (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      category TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS claim_notes (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      author_type TEXT NOT NULL,
      author_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS claim_status_history (
      id TEXT PRIMARY KEY,
      claim_id TEXT NOT NULL,
      old_status TEXT NULL,
      new_status TEXT NOT NULL,
      changed_by_type TEXT NOT NULL,
      changed_by_name TEXT NOT NULL,
      comment TEXT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
    );
  `);

  // Ensure Admin SILIA exists securely
  const existingAdmin = await dbGet('SELECT * FROM admin WHERE username = ?', ['SILIA']);
  if (!existingAdmin) {
    console.log('🔑 Création du compte administrateur initial SILIA...');
    const adminId = crypto.randomUUID ? crypto.randomUUID() : `admin-${Date.now()}`;
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync('SILIA2026', salt);

    await dbRun(
      `INSERT INTO admin (id, username, password_hash, nom, prenom, email) VALUES (?, ?, ?, ?, ?, ?)`,
      [adminId, 'SILIA', passwordHash, 'Administrateur', 'SILIA', 'admin@silia.fr']
    );
    console.log('✅ Compte administrateur SILIA créé avec succès.');
  } else {
    console.log('✅ Compte administrateur SILIA vérifié.');
  }
}

export { UPLOADS_DIR };

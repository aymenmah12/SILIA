import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { dbAll, dbGet, dbRun, UPLOADS_DIR } from './db';
import { authenticateToken, generateToken, requireRole, AuthenticatedRequest } from './auth';

const router = Router();

// Multer storage setup
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.png';
    cb(null, 'file-' + uniqueSuffix + ext);
  },
});

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Type de fichier non autorisé. Formats acceptés : JPG, PNG, WEBP, PDF.'));
    }
    cb(null, true);
  },
});

// Generate next claim number format: SIN-2026-000001
async function generateClaimNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const row = await dbGet<{ count: number }>(`SELECT COUNT(*) as count FROM claims`);
  const nextNum = (row?.count || 0) + 1;
  const padded = String(nextNum).padStart(6, '0');
  return `SIN-${year}-${padded}`;
}

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

// Register User (Assuré)
router.post('/auth/register', async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, telephone, adresse, password } = req.body;

    if (!nom || !prenom || !email || !telephone || !adresse || !password) {
      return res.status(400).json({ error: 'Tous les champs sont obligatoires.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
    }

    // Check if email exists in users or employees
    const existingUser = await dbGet('SELECT email FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    const existingEmp = await dbGet('SELECT email FROM employees WHERE email = ?', [email.toLowerCase().trim()]);
    
    if (existingUser || existingEmp) {
      return res.status(400).json({ error: 'Un compte avec cet email existe déjà.' });
    }

    const userId = crypto.randomUUID ? crypto.randomUUID() : `usr-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    await dbRun(
      `INSERT INTO users (id, nom, prenom, email, telephone, adresse, password_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, nom.trim(), prenom.trim(), email.toLowerCase().trim(), telephone.trim(), adresse.trim(), passwordHash]
    );

    const payload = {
      id: userId,
      role: 'USER' as const,
      email: email.toLowerCase().trim(),
      name: `${prenom.trim()} ${nom.trim()}`,
    };

    const token = generateToken(payload);

    return res.status(201).json({
      message: 'Compte créé avec succès.',
      token,
      user: {
        id: userId,
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: email.toLowerCase().trim(),
        telephone: telephone.trim(),
        adresse: adresse.trim(),
        role: 'USER',
      },
    });
  } catch (err: any) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Erreur lors de la création du compte.' });
  }
});

// Login (Supports USER, EMPLOYEE, ADMIN)
router.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const { login, password } = req.body; // login can be email or username 'SILIA'

    if (!login || !password) {
      return res.status(400).json({ error: 'Identifiant et mot de passe requis.' });
    }

    const cleanLogin = login.trim();

    // 1. Check ADMIN table first
    const adminAccount = await dbGet<any>(
      'SELECT * FROM admin WHERE username = ? OR email = ?',
      [cleanLogin, cleanLogin.toLowerCase()]
    );

    if (adminAccount) {
      const match = bcrypt.compareSync(password, adminAccount.password_hash);
      if (match) {
        const payload = {
          id: adminAccount.id,
          role: 'ADMIN' as const,
          email: adminAccount.email,
          name: `${adminAccount.prenom} ${adminAccount.nom}`,
          username: adminAccount.username,
        };
        const token = generateToken(payload);
        return res.json({
          token,
          user: {
            id: adminAccount.id,
            nom: adminAccount.nom,
            prenom: adminAccount.prenom,
            email: adminAccount.email,
            username: adminAccount.username,
            role: 'ADMIN',
          },
        });
      }
    }

    // 2. Check EMPLOYEE table
    const employeeAccount = await dbGet<any>(
      'SELECT * FROM employees WHERE (email = ? OR matricule = ?) AND is_active = 1',
      [cleanLogin.toLowerCase(), cleanLogin]
    );

    if (employeeAccount) {
      const match = bcrypt.compareSync(password, employeeAccount.password_hash);
      if (match) {
        const payload = {
          id: employeeAccount.id,
          role: 'EMPLOYEE' as const,
          email: employeeAccount.email,
          name: `${employeeAccount.prenom} ${employeeAccount.nom}`,
          matricule: employeeAccount.matricule,
          can_view_all: !!employeeAccount.can_view_all,
        };
        const token = generateToken(payload);
        return res.json({
          token,
          user: {
            id: employeeAccount.id,
            nom: employeeAccount.nom,
            prenom: employeeAccount.prenom,
            email: employeeAccount.email,
            telephone: employeeAccount.telephone,
            matricule: employeeAccount.matricule,
            role_description: employeeAccount.role_description,
            can_view_all: !!employeeAccount.can_view_all,
            can_edit_status: !!employeeAccount.can_edit_status,
            can_add_notes: !!employeeAccount.can_add_notes,
            role: 'EMPLOYEE',
          },
        });
      }
    }

    // 3. Check USER table
    const userAccount = await dbGet<any>(
      'SELECT * FROM users WHERE email = ? AND is_active = 1',
      [cleanLogin.toLowerCase()]
    );

    if (userAccount) {
      const match = bcrypt.compareSync(password, userAccount.password_hash);
      if (match) {
        const payload = {
          id: userAccount.id,
          role: 'USER' as const,
          email: userAccount.email,
          name: `${userAccount.prenom} ${userAccount.nom}`,
        };
        const token = generateToken(payload);
        return res.json({
          token,
          user: {
            id: userAccount.id,
            nom: userAccount.nom,
            prenom: userAccount.prenom,
            email: userAccount.email,
            telephone: userAccount.telephone,
            adresse: userAccount.adresse,
            role: 'USER',
          },
        });
      }
    }

    return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Erreur lors de la connexion.' });
  }
});

// Get Current User Profile
router.get('/auth/me', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, role } = req.user!;

    if (role === 'ADMIN') {
      const admin = await dbGet<any>('SELECT id, username, nom, prenom, email FROM admin WHERE id = ?', [id]);
      if (!admin) return res.status(404).json({ error: 'Compte administrateur introuvable.' });
      return res.json({ ...admin, role: 'ADMIN' });
    }

    if (role === 'EMPLOYEE') {
      const emp = await dbGet<any>('SELECT id, nom, prenom, email, telephone, matricule, role_description, can_view_all, can_edit_status, can_add_notes, is_active FROM employees WHERE id = ?', [id]);
      if (!emp || !emp.is_active) return res.status(404).json({ error: 'Compte employé introuvable ou désactivé.' });
      return res.json({ ...emp, can_view_all: !!emp.can_view_all, can_edit_status: !!emp.can_edit_status, can_add_notes: !!emp.can_add_notes, role: 'EMPLOYEE' });
    }

    const user = await dbGet<any>('SELECT id, nom, prenom, email, telephone, adresse, is_active FROM users WHERE id = ?', [id]);
    if (!user || !user.is_active) return res.status(404).json({ error: 'Compte introuvable ou désactivé.' });
    return res.json({ ...user, role: 'USER' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur serveur lors de la récupération du profil.' });
  }
});

// Update Profile
router.put('/auth/profile', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, role } = req.user!;
    const { nom, prenom, telephone, adresse, current_password, new_password } = req.body;

    if (role === 'USER') {
      const user = await dbGet<any>('SELECT * FROM users WHERE id = ?', [id]);
      if (!user) return res.status(404).json({ error: 'Utilisateur introuvable.' });

      let newPasswordHash = user.password_hash;
      if (new_password) {
        if (!current_password || !bcrypt.compareSync(current_password, user.password_hash)) {
          return res.status(400).json({ error: 'Mot de passe actuel incorrect.' });
        }
        newPasswordHash = bcrypt.hashSync(new_password, bcrypt.genSaltSync(10));
      }

      await dbRun(
        `UPDATE users SET nom = ?, prenom = ?, telephone = ?, adresse = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [nom || user.nom, prenom || user.prenom, telephone || user.telephone, adresse || user.adresse, newPasswordHash, id]
      );

      const updated = await dbGet<any>('SELECT id, nom, prenom, email, telephone, adresse FROM users WHERE id = ?', [id]);
      return res.json({ message: 'Profil mis à jour avec succès.', user: { ...updated, role: 'USER' } });
    }

    if (role === 'EMPLOYEE') {
      const emp = await dbGet<any>('SELECT * FROM employees WHERE id = ?', [id]);
      if (!emp) return res.status(404).json({ error: 'Employé introuvable.' });

      let newPasswordHash = emp.password_hash;
      if (new_password) {
        if (!current_password || !bcrypt.compareSync(current_password, emp.password_hash)) {
          return res.status(400).json({ error: 'Mot de passe actuel incorrect.' });
        }
        newPasswordHash = bcrypt.hashSync(new_password, bcrypt.genSaltSync(10));
      }

      await dbRun(
        `UPDATE employees SET nom = ?, prenom = ?, telephone = ?, password_hash = ? WHERE id = ?`,
        [nom || emp.nom, prenom || emp.prenom, telephone || emp.telephone, newPasswordHash, id]
      );

      const updated = await dbGet<any>('SELECT id, nom, prenom, email, telephone, matricule, role_description FROM employees WHERE id = ?', [id]);
      return res.json({ message: 'Profil mis à jour avec succès.', user: { ...updated, role: 'EMPLOYEE' } });
    }

    if (role === 'ADMIN') {
      const admin = await dbGet<any>('SELECT * FROM admin WHERE id = ?', [id]);
      if (!admin) return res.status(404).json({ error: 'Administrateur introuvable.' });

      let newPasswordHash = admin.password_hash;
      if (new_password) {
        if (!current_password || !bcrypt.compareSync(current_password, admin.password_hash)) {
          return res.status(400).json({ error: 'Mot de passe actuel incorrect.' });
        }
        newPasswordHash = bcrypt.hashSync(new_password, bcrypt.genSaltSync(10));
      }

      await dbRun(
        `UPDATE admin SET nom = ?, prenom = ?, password_hash = ? WHERE id = ?`,
        [nom || admin.nom, prenom || admin.prenom, newPasswordHash, id]
      );

      const updated = await dbGet<any>('SELECT id, username, nom, prenom, email FROM admin WHERE id = ?', [id]);
      return res.json({ message: 'Profil administrateur mis à jour.', user: { ...updated, role: 'ADMIN' } });
    }
  } catch (err: any) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Erreur lors de la mise à jour du profil.' });
  }
});

// ==========================================
// FILE UPLOAD ENDPOINT
// ==========================================

router.post('/upload', authenticateToken, upload.array('files', 10), (req: AuthenticatedRequest, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'Aucun fichier téléchargé.' });
    }

    const uploadedFiles = files.map((file) => ({
      file_name: file.originalname,
      file_path: `/uploads/${file.filename}`,
      mime_type: file.mimetype,
      file_size: file.size,
    }));

    return res.json({ files: uploadedFiles });
  } catch (err: any) {
    console.error('Upload error:', err);
    return res.status(500).json({ error: 'Erreur lors du téléversement du fichier.' });
  }
});

// ==========================================
// CLAIMS (SINISTRES) ROUTES
// ==========================================

// Create Claim
router.post('/claims', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const {
      // Véhicule 1 (Assuré)
      v1_brand,
      v1_model,
      v1_license_plate,
      v1_year,
      v1_color,
      v1_insurance_contract_number,
      v1_insurance_company,

      // Véhicule 2 / Tiers
      v2_full_name,
      v2_phone,
      v2_address,
      v2_brand,
      v2_model,
      v2_license_plate,
      v2_year,
      v2_insurance_company,
      v2_insurance_contract_number,

      // Accident
      incident_date,
      incident_time,
      incident_location,
      incident_description,
      circumstances,
      damages_observed,
      witnesses,

      // Photos & Documents
      files, // Array of { category, file_name, file_path, mime_type, file_size }
    } = req.body;

    // Validate required fields
    if (
      !v1_brand ||
      !v1_model ||
      !v1_license_plate ||
      !v1_year ||
      !v1_insurance_contract_number ||
      !incident_date ||
      !incident_time ||
      !incident_location ||
      !incident_description ||
      !circumstances ||
      !damages_observed
    ) {
      return res.status(400).json({ error: 'Veuillez remplir tous les champs obligatoires du formulaire.' });
    }

    const claimId = crypto.randomUUID ? crypto.randomUUID() : `clm-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const claimNumber = await generateClaimNumber();

    // Insert claim
    await dbRun(
      `INSERT INTO claims (
        id, claim_number, user_id, status, incident_date, incident_time,
        incident_location, incident_description, circumstances, damages_observed, witnesses
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        claimId,
        claimNumber,
        userId,
        'Déclaration envoyée',
        incident_date,
        incident_time,
        incident_location,
        incident_description,
        circumstances,
        damages_observed,
        witnesses || '',
      ]
    );

    // Insert Vehicle 1 (Insured)
    const v1Id = crypto.randomUUID ? crypto.randomUUID() : `v1-${Date.now()}`;
    await dbRun(
      `INSERT INTO vehicles (
        id, claim_id, vehicle_type, brand, model, license_plate, year, color, insurance_company, insurance_contract_number
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        v1Id,
        claimId,
        'VEHICLE_1_INSURED',
        v1_brand,
        v1_model,
        v1_license_plate,
        parseInt(v1_year) || new Date().getFullYear(),
        v1_color || '',
        v1_insurance_company || 'SILIA Assurances',
        v1_insurance_contract_number,
      ]
    );

    // Insert Vehicle 2 & Participant Tiers if provided
    if (v2_full_name || v2_license_plate || v2_brand) {
      const pId = crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now()}`;
      await dbRun(
        `INSERT INTO claim_participants (
          id, claim_id, role, full_name, phone, address, insurance_company, insurance_contract_number
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          pId,
          claimId,
          'TIERS',
          v2_full_name || 'Tiers non identifié',
          v2_phone || '',
          v2_address || '',
          v2_insurance_company || '',
          v2_insurance_contract_number || '',
        ]
      );

      if (v2_brand || v2_license_plate) {
        const v2Id = crypto.randomUUID ? crypto.randomUUID() : `v2-${Date.now()}`;
        await dbRun(
          `INSERT INTO vehicles (
            id, claim_id, vehicle_type, brand, model, license_plate, year, insurance_company, insurance_contract_number
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            v2Id,
            claimId,
            'VEHICLE_2_THIRD_PARTY',
            v2_brand || 'Inconnue',
            v2_model || 'Inconnu',
            v2_license_plate || 'Inconnu',
            parseInt(v2_year) || 2020,
            v2_insurance_company || '',
            v2_insurance_contract_number || '',
          ]
        );
      }
    }

    // Insert Attached Files
    if (Array.isArray(files) && files.length > 0) {
      for (const file of files) {
        const fileId = crypto.randomUUID ? crypto.randomUUID() : `fl-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
        await dbRun(
          `INSERT INTO claim_files (
            id, claim_id, category, file_name, file_path, mime_type, file_size
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            fileId,
            claimId,
            file.category || 'DOCUMENTS',
            file.file_name || 'Fichier sans nom',
            file.file_path,
            file.mime_type || 'image/jpeg',
            file.file_size || 0,
          ]
        );
      }
    }

    // Insert initial status history
    const histId = crypto.randomUUID ? crypto.randomUUID() : `hist-${Date.now()}`;
    await dbRun(
      `INSERT INTO claim_status_history (
        id, claim_id, old_status, new_status, changed_by_type, changed_by_name, comment
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        histId,
        claimId,
        null,
        'Déclaration envoyée',
        'USER',
        req.user!.name,
        'Déclaration initiale transmise par l’assuré.',
      ]
    );

    return res.status(201).json({
      message: 'Sinistre déclaré avec succès.',
      claim_id: claimId,
      claim_number: claimNumber,
    });
  } catch (err: any) {
    console.error('Create claim error:', err);
    return res.status(500).json({ error: 'Erreur lors de la déclaration du sinistre.' });
  }
});

// List Claims (User, Employee, Admin)
router.get('/claims', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, role, can_view_all } = req.user!;
    const { search, status } = req.query;

    let sql = `
      SELECT c.*, 
        u.nom as user_nom, u.prenom as user_prenom, u.email as user_email, u.telephone as user_telephone,
        e.nom as emp_nom, e.prenom as emp_prenom, e.matricule as emp_matricule,
        (SELECT COUNT(*) FROM claim_files WHERE claim_id = c.id) as files_count,
        (SELECT COUNT(*) FROM claim_notes WHERE claim_id = c.id) as notes_count,
        (SELECT brand || ' ' || model || ' (' || license_plate || ')' FROM vehicles WHERE claim_id = c.id AND vehicle_type = 'VEHICLE_1_INSURED' LIMIT 1) as vehicle_summary
      FROM claims c
      JOIN users u ON c.user_id = u.id
      LEFT JOIN employees e ON c.assigned_employee_id = e.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (role === 'USER') {
      sql += ` AND c.user_id = ?`;
      params.push(id);
    } else if (role === 'EMPLOYEE' && !can_view_all) {
      sql += ` AND c.assigned_employee_id = ?`;
      params.push(id);
    }

    if (status && typeof status === 'string' && status !== 'ALL') {
      sql += ` AND c.status = ?`;
      params.push(status);
    }

    if (search && typeof search === 'string' && search.trim()) {
      const q = `%${search.trim()}%`;
      sql += ` AND (c.claim_number LIKE ? OR u.nom LIKE ? OR u.prenom LIKE ? OR c.incident_location LIKE ?)`;
      params.push(q, q, q, q);
    }

    sql += ` ORDER BY c.created_at DESC`;

    const claims = await dbAll(sql, params);
    return res.json(claims);
  } catch (err: any) {
    console.error('List claims error:', err);
    return res.status(500).json({ error: 'Erreur lors de la récupération des sinistres.' });
  }
});

// Get Claim Detail
router.get('/claims/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const claimId = req.params.id;
    const { id, role, can_view_all } = req.user!;

    // Fetch claim with user info & employee info
    const claim = await dbGet<any>(
      `SELECT c.*, 
        u.id as user_id, u.nom as user_nom, u.prenom as user_prenom, u.email as user_email, u.telephone as user_telephone, u.adresse as user_adresse,
        e.id as emp_id, e.nom as emp_nom, e.prenom as emp_prenom, e.email as emp_email, e.telephone as emp_telephone, e.matricule as emp_matricule
      FROM claims c
      JOIN users u ON c.user_id = u.id
      LEFT JOIN employees e ON c.assigned_employee_id = e.id
      WHERE c.id = ?`,
      [claimId]
    );

    if (!claim) {
      return res.status(404).json({ error: 'Sinistre introuvable.' });
    }

    // Security Permission Verification
    if (role === 'USER' && claim.user_id !== id) {
      return res.status(403).json({ error: 'Vous n’avez pas l’autorisation de consulter ce sinistre.' });
    }
    if (role === 'EMPLOYEE' && !can_view_all && claim.assigned_employee_id !== id) {
      return res.status(403).json({ error: 'Ce sinistre ne vous est pas attribué.' });
    }

    // Fetch associated tables
    const vehicles = await dbAll(`SELECT * FROM vehicles WHERE claim_id = ? ORDER BY created_at ASC`, [claimId]);
    const participants = await dbAll(`SELECT * FROM claim_participants WHERE claim_id = ? ORDER BY created_at ASC`, [claimId]);
    const files = await dbAll(`SELECT * FROM claim_files WHERE claim_id = ? ORDER BY uploaded_at ASC`, [claimId]);
    const notes = await dbAll(`SELECT * FROM claim_notes WHERE claim_id = ? ORDER BY created_at ASC`, [claimId]);
    const history = await dbAll(`SELECT * FROM claim_status_history WHERE claim_id = ? ORDER BY created_at DESC`, [claimId]);

    return res.json({
      ...claim,
      vehicles,
      participants,
      files,
      notes,
      history,
    });
  } catch (err: any) {
    console.error('Get claim detail error:', err);
    return res.status(500).json({ error: 'Erreur lors de la récupération du détail du sinistre.' });
  }
});

// Update Claim Status (ADMIN or EMPLOYEE)
router.patch('/claims/:id/status', authenticateToken, requireRole(['ADMIN', 'EMPLOYEE']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const claimId = req.params.id;
    const { new_status, comment } = req.body;
    const { id, role, name, can_edit_status } = req.user!;

    if (role === 'EMPLOYEE' && !can_edit_status) {
      return res.status(403).json({ error: 'Vous n’avez pas les droits pour modifier le statut d’un dossier.' });
    }

    if (!new_status) {
      return res.status(400).json({ error: 'Nouveau statut requis.' });
    }

    const claim = await dbGet<any>('SELECT * FROM claims WHERE id = ?', [claimId]);
    if (!claim) {
      return res.status(404).json({ error: 'Sinistre introuvable.' });
    }

    const oldStatus = claim.status;

    await dbRun(
      `UPDATE claims SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [new_status, claimId]
    );

    // Record history
    const histId = crypto.randomUUID ? crypto.randomUUID() : `hist-${Date.now()}`;
    await dbRun(
      `INSERT INTO claim_status_history (
        id, claim_id, old_status, new_status, changed_by_type, changed_by_name, comment
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [histId, claimId, oldStatus, new_status, role, name, comment || 'Changement de statut.']
    );

    return res.json({ message: 'Statut du sinistre mis à jour avec succès.', new_status });
  } catch (err: any) {
    console.error('Update claim status error:', err);
    return res.status(500).json({ error: 'Erreur lors de la mise à jour du statut.' });
  }
});

// Assign Employee to Claim (ADMIN)
router.patch('/claims/:id/assign', authenticateToken, requireRole(['ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const claimId = req.params.id;
    const { employee_id } = req.body;

    const claim = await dbGet<any>('SELECT * FROM claims WHERE id = ?', [claimId]);
    if (!claim) return res.status(404).json({ error: 'Sinistre introuvable.' });

    let empName = 'Non attribué';
    if (employee_id) {
      const emp = await dbGet<any>('SELECT * FROM employees WHERE id = ?', [employee_id]);
      if (!emp) return res.status(400).json({ error: 'Employé attribué introuvable.' });
      empName = `${emp.prenom} ${emp.nom}`;
    }

    await dbRun(
      `UPDATE claims SET assigned_employee_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [employee_id || null, claimId]
    );

    // Add observation
    const noteId = crypto.randomUUID ? crypto.randomUUID() : `note-${Date.now()}`;
    await dbRun(
      `INSERT INTO claim_notes (id, claim_id, author_type, author_id, author_name, content)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        noteId,
        claimId,
        'ADMIN',
        req.user!.id,
        req.user!.name,
        employee_id ? `Dossier attribué à l’employé : ${empName}` : 'Dossier désattribué.',
      ]
    );

    return res.json({ message: 'Attribution mise à jour avec succès.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de l’attribution du dossier.' });
  }
});

// Add Observation/Note to Claim
router.post('/claims/:id/notes', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const claimId = req.params.id;
    const { content } = req.body;
    const { id, role, name, can_add_notes } = req.user!;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Le contenu de l’observation est obligatoire.' });
    }

    if (role === 'EMPLOYEE' && !can_add_notes) {
      return res.status(403).json({ error: 'Vous n’avez pas l’autorisation d’ajouter des observations.' });
    }

    const claim = await dbGet<any>('SELECT * FROM claims WHERE id = ?', [claimId]);
    if (!claim) return res.status(404).json({ error: 'Sinistre introuvable.' });

    if (role === 'USER' && claim.user_id !== id) {
      return res.status(403).json({ error: 'Non autorisé.' });
    }

    const noteId = crypto.randomUUID ? crypto.randomUUID() : `note-${Date.now()}`;
    await dbRun(
      `INSERT INTO claim_notes (id, claim_id, author_type, author_id, author_name, content)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [noteId, claimId, role, id, name, content.trim()]
    );

    const newNote = await dbGet('SELECT * FROM claim_notes WHERE id = ?', [noteId]);
    return res.status(201).json({ message: 'Observation ajoutée avec succès.', note: newNote });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de l’ajout de l’observation.' });
  }
});

// Add files to existing claim
router.post('/claims/:id/files', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const claimId = req.params.id;
    const { files } = req.body; // Array of { category, file_name, file_path, mime_type, file_size }
    const { id, role, can_view_all } = req.user!;

    const claim = await dbGet<any>('SELECT * FROM claims WHERE id = ?', [claimId]);
    if (!claim) return res.status(404).json({ error: 'Sinistre introuvable.' });

    if (role === 'USER' && claim.user_id !== id) {
      return res.status(403).json({ error: 'Non autorisé.' });
    }
    if (role === 'EMPLOYEE' && !can_view_all && claim.assigned_employee_id !== id) {
      return res.status(403).json({ error: 'Ce sinistre ne vous est pas attribué.' });
    }

    if (!Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ error: 'Aucun fichier fourni.' });
    }

    const insertedFiles = [];
    for (const f of files) {
      const fileId = crypto.randomUUID ? crypto.randomUUID() : `fl-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
      await dbRun(
        `INSERT INTO claim_files (id, claim_id, category, file_name, file_path, mime_type, file_size)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [fileId, claimId, f.category || 'DOCUMENTS', f.file_name, f.file_path, f.mime_type || 'image/png', f.file_size || 0]
      );
      insertedFiles.push(await dbGet('SELECT * FROM claim_files WHERE id = ?', [fileId]));
    }

    return res.json({ message: 'Fichiers ajoutés au dossier.', files: insertedFiles });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de l’ajout des fichiers.' });
  }
});

// ==========================================
// ADMIN USER & EMPLOYEE MANAGEMENT
// ==========================================

// List Users (ADMIN)
router.get('/admin/users', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    let sql = `
      SELECT u.id, u.nom, u.prenom, u.email, u.telephone, u.adresse, u.is_active, u.created_at,
        (SELECT COUNT(*) FROM claims WHERE user_id = u.id) as claims_count
      FROM users u
      WHERE 1=1
    `;
    const params: any[] = [];

    if (search && typeof search === 'string' && search.trim()) {
      const q = `%${search.trim()}%`;
      sql += ` AND (u.nom LIKE ? OR u.prenom LIKE ? OR u.email LIKE ? OR u.telephone LIKE ?)`;
      params.push(q, q, q, q);
    }

    sql += ` ORDER BY u.created_at DESC`;
    const users = await dbAll(sql, params);
    return res.json(users);
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs.' });
  }
});

// Toggle User Status / Deactivate / Activate (ADMIN)
router.patch('/admin/users/:id/status', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const { is_active } = req.body;
    await dbRun(`UPDATE users SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [is_active ? 1 : 0, req.params.id]);
    return res.json({ message: 'Statut du compte utilisateur mis à jour.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la mise à jour.' });
  }
});

// Delete User (ADMIN)
router.delete('/admin/users/:id', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    await dbRun(`DELETE FROM users WHERE id = ?`, [req.params.id]);
    return res.json({ message: 'Compte utilisateur supprimé avec succès.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la suppression de l’utilisateur.' });
  }
});

// List Employees (ADMIN)
router.get('/admin/employees', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const employees = await dbAll(`
      SELECT e.id, e.nom, e.prenom, e.email, e.telephone, e.matricule, e.role_description,
             e.can_view_all, e.can_edit_status, e.can_add_notes, e.is_active, e.created_at,
             (SELECT COUNT(*) FROM claims WHERE assigned_employee_id = e.id) as assigned_claims_count
      FROM employees e
      ORDER BY e.created_at DESC
    `);
    return res.json(employees.map(emp => ({
      ...emp,
      can_view_all: !!emp.can_view_all,
      can_edit_status: !!emp.can_edit_status,
      can_add_notes: !!emp.can_add_notes,
    })));
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la récupération des employés.' });
  }
});

// Create Employee (ADMIN)
router.post('/admin/employees', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const { nom, prenom, email, telephone, password, matricule, role_description, can_view_all, can_edit_status, can_add_notes } = req.body;

    if (!nom || !prenom || !email || !telephone || !password || !matricule) {
      return res.status(400).json({ error: 'Tous les champs obligatoires doivent être remplis.' });
    }

    const existingEmp = await dbGet('SELECT id FROM employees WHERE email = ? OR matricule = ?', [email.toLowerCase().trim(), matricule.trim()]);
    if (existingEmp) {
      return res.status(400).json({ error: 'Un employé avec cet email ou matricule existe déjà.' });
    }

    const empId = crypto.randomUUID ? crypto.randomUUID() : `emp-${Date.now()}`;
    const passwordHash = bcrypt.hashSync(password, bcrypt.genSaltSync(10));

    await dbRun(
      `INSERT INTO employees (
        id, nom, prenom, email, telephone, password_hash, matricule, role_description,
        can_view_all, can_edit_status, can_add_notes, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        empId,
        nom.trim(),
        prenom.trim(),
        email.toLowerCase().trim(),
        telephone.trim(),
        passwordHash,
        matricule.trim(),
        role_description || 'Gestionnaire de sinistres',
        can_view_all ? 1 : 0,
        can_edit_status !== false ? 1 : 0,
        can_add_notes !== false ? 1 : 0,
      ]
    );

    return res.status(201).json({ message: 'Compte employé créé avec succès.', id: empId });
  } catch (err: any) {
    console.error('Create employee error:', err);
    return res.status(500).json({ error: 'Erreur lors de la création du compte employé.' });
  }
});

// Edit Employee (ADMIN)
router.patch('/admin/employees/:id', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const { nom, prenom, telephone, role_description, can_view_all, can_edit_status, can_add_notes, is_active, password } = req.body;
    const empId = req.params.id;

    const emp = await dbGet<any>('SELECT * FROM employees WHERE id = ?', [empId]);
    if (!emp) return res.status(404).json({ error: 'Employé introuvable.' });

    let passwordHash = emp.password_hash;
    if (password && password.trim()) {
      passwordHash = bcrypt.hashSync(password.trim(), bcrypt.genSaltSync(10));
    }

    await dbRun(
      `UPDATE employees SET 
        nom = ?, prenom = ?, telephone = ?, role_description = ?,
        can_view_all = ?, can_edit_status = ?, can_add_notes = ?, is_active = ?, password_hash = ?
      WHERE id = ?`,
      [
        nom || emp.nom,
        prenom || emp.prenom,
        telephone || emp.telephone,
        role_description || emp.role_description,
        can_view_all !== undefined ? (can_view_all ? 1 : 0) : emp.can_view_all,
        can_edit_status !== undefined ? (can_edit_status ? 1 : 0) : emp.can_edit_status,
        can_add_notes !== undefined ? (can_add_notes ? 1 : 0) : emp.can_add_notes,
        is_active !== undefined ? (is_active ? 1 : 0) : emp.is_active,
        passwordHash,
        empId,
      ]
    );

    return res.json({ message: 'Employé mis à jour avec succès.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la modification de l’employé.' });
  }
});

// Delete Employee (ADMIN)
router.delete('/admin/employees/:id', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    await dbRun(`DELETE FROM employees WHERE id = ?`, [req.params.id]);
    return res.json({ message: 'Compte employé supprimé.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la suppression de l’employé.' });
  }
});

// Admin Global Dashboard Stats
router.get('/admin/stats', authenticateToken, requireRole(['ADMIN']), async (req: Request, res: Response) => {
  try {
    const claimsCount = await dbGet<{ count: number }>('SELECT COUNT(*) as count FROM claims');
    const usersCount = await dbGet<{ count: number }>('SELECT COUNT(*) as count FROM users');
    const employeesCount = await dbGet<{ count: number }>('SELECT COUNT(*) as count FROM employees');

    const statusBreakdown = await dbAll<{ status: string; count: number }>(`
      SELECT status, COUNT(*) as count FROM claims GROUP BY status
    `);

    return res.json({
      total_claims: claimsCount?.count || 0,
      total_users: usersCount?.count || 0,
      total_employees: employeesCount?.count || 0,
      status_breakdown: statusBreakdown || [],
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Erreur lors de la récupération des statistiques.' });
  }
});

export default router;

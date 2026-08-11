export type UserRole = 'USER' | 'EMPLOYEE' | 'ADMIN';

export interface UserProfile {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  role: UserRole;
  username?: string; // For Admin
  matricule?: string; // For Employee
  role_description?: string; // For Employee
  can_view_all?: boolean; // For Employee
  can_edit_status?: boolean; // For Employee
  can_add_notes?: boolean; // For Employee
  is_active?: boolean;
}

export type ClaimStatus =
  | 'Déclaration envoyée'
  | 'En cours de traitement'
  | 'En cours d’expertise'
  | 'Informations complémentaires demandées'
  | 'Acceptée'
  | 'Refusée'
  | 'Dossier clôturé';

export interface Vehicle {
  id: string;
  claim_id: string;
  vehicle_type: 'VEHICLE_1_INSURED' | 'VEHICLE_2_THIRD_PARTY';
  brand: string;
  model: string;
  license_plate: string;
  year: number;
  color?: string;
  insurance_company?: string;
  insurance_contract_number: string;
}

export interface ClaimParticipant {
  id: string;
  claim_id: string;
  role: string;
  full_name: string;
  phone: string;
  address: string;
  insurance_company?: string;
  insurance_contract_number?: string;
}

export interface ClaimFile {
  id: string;
  claim_id: string;
  category: 'PHOTOS_VEHICLE_1' | 'PHOTOS_VEHICLE_2' | 'PHOTOS_ACCIDENT' | 'DOCUMENTS';
  file_name: string;
  file_path: string;
  mime_type: string;
  file_size: number;
  uploaded_at: string;
}

export interface ClaimNote {
  id: string;
  claim_id: string;
  author_type: UserRole;
  author_id: string;
  author_name: string;
  content: string;
  created_at: string;
}

export interface ClaimStatusHistory {
  id: string;
  claim_id: string;
  old_status?: string;
  new_status: string;
  changed_by_type: UserRole;
  changed_by_name: string;
  comment?: string;
  created_at: string;
}

export interface Claim {
  id: string;
  claim_number: string;
  user_id: string;
  status: ClaimStatus;
  assigned_employee_id?: string;
  incident_date: string;
  incident_time: string;
  incident_location: string;
  incident_description: string;
  circumstances: string;
  damages_observed: string;
  witnesses?: string;
  created_at: string;
  updated_at: string;

  // Joined fields
  user_nom?: string;
  user_prenom?: string;
  user_email?: string;
  user_telephone?: string;
  user_adresse?: string;
  emp_nom?: string;
  emp_prenom?: string;
  emp_email?: string;
  emp_matricule?: string;
  files_count?: number;
  notes_count?: number;
  vehicle_summary?: string;

  // Detailed relations
  vehicles?: Vehicle[];
  participants?: ClaimParticipant[];
  files?: ClaimFile[];
  notes?: ClaimNote[];
  history?: ClaimStatusHistory[];
}

export interface EmployeeAccount {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  matricule: string;
  role_description: string;
  can_view_all: boolean;
  can_edit_status: boolean;
  can_add_notes: boolean;
  is_active: boolean;
  created_at: string;
  assigned_claims_count?: number;
}

export interface AdminUserItem {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  is_active: boolean;
  created_at: string;
  claims_count?: number;
}

export interface AdminStats {
  total_claims: number;
  total_users: number;
  total_employees: number;
  status_breakdown: { status: string; count: number }[];
}

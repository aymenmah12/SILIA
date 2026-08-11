import {
  UserProfile,
  Claim,
  AdminUserItem,
  EmployeeAccount,
  AdminStats,
  ClaimNote,
  ClaimFile,
} from '../types';

const API_BASE = '/api';

export function getAuthToken(): string | null {
  return localStorage.getItem('silia_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('silia_token', token);
}

export function clearAuthToken() {
  localStorage.removeItem('silia_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Erreur (${res.status})`);
  }

  return data as T;
}

export const api = {
  // AUTH
  register: (userData: any) =>
    request<{ message: string; token: string; user: UserProfile }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  login: (credentials: { login: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  getMe: () => request<UserProfile>('/auth/me'),

  updateProfile: (profileData: any) =>
    request<{ message: string; user: UserProfile }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    }),

  // FILE UPLOAD
  uploadFiles: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));

    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erreur lors de l’envoi des fichiers.');
    return data as { files: { file_name: string; file_path: string; mime_type: string; file_size: number }[] };
  },

  // CLAIMS
  createClaim: (claimData: any) =>
    request<{ message: string; claim_id: string; claim_number: string }>('/claims', {
      method: 'POST',
      body: JSON.stringify(claimData),
    }),

  getClaims: (params?: { search?: string; status?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status) query.append('status', params.status);
    return request<Claim[]>(`/claims?${query.toString()}`);
  },

  getClaimDetail: (id: string) => request<Claim>(`/claims/${id}`),

  updateClaimStatus: (id: string, new_status: string, comment?: string) =>
    request<{ message: string; new_status: string }>(`/claims/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ new_status, comment }),
    }),

  assignClaim: (id: string, employee_id: string | null) =>
    request<{ message: string }>(`/claims/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ employee_id }),
    }),

  addClaimNote: (id: string, content: string) =>
    request<{ message: string; note: ClaimNote }>(`/claims/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  addClaimFiles: (id: string, files: any[]) =>
    request<{ message: string; files: ClaimFile[] }>(`/claims/${id}/files`, {
      method: 'POST',
      body: JSON.stringify({ files }),
    }),

  // ADMIN
  getAdminUsers: (search?: string) =>
    request<AdminUserItem[]>(`/admin/users?search=${encodeURIComponent(search || '')}`),

  toggleUserStatus: (id: string, is_active: boolean) =>
    request<{ message: string }>(`/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active }),
    }),

  deleteUser: (id: string) =>
    request<{ message: string }>(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  getAdminEmployees: () => request<EmployeeAccount[]>('/admin/employees'),

  createEmployee: (empData: any) =>
    request<{ message: string; id: string }>('/admin/employees', {
      method: 'POST',
      body: JSON.stringify(empData),
    }),

  updateEmployee: (id: string, empData: any) =>
    request<{ message: string }>(`/admin/employees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(empData),
    }),

  deleteEmployee: (id: string) =>
    request<{ message: string }>(`/admin/employees/${id}`, {
      method: 'DELETE',
    }),

  getAdminStats: () => request<AdminStats>('/admin/stats'),
};

export type UserRole = 'Aluno' | 'Professor' | 'Administrador';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  matricula?: string;
  siape?: string;
  isRootAdministrator?: boolean;
  avatarUrl?: string;
  isActive?: boolean;
  emailConfirmed?: boolean;
  createdAt?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string | null;
  data: T;
  errors: string[] | null;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

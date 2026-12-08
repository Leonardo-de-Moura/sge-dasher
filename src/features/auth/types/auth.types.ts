import type { User, UserRole } from '../../../shared/types/common';

export interface LoginRequest {
  email: string;
  password: string;
  portalRole?: UserRole;
}

export interface AuthSessionResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface EmailConfirmationResult {
  email: string;
  role: UserRole;
}

export interface RegisterStudentRequest {
  name: string;
  email: string;
  matricula?: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterTeacherRequest {
  name: string;
  email: string;
  siape: string;
  password: string;
  confirmPassword: string;
}

export interface AdminBootstrapRequest {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AdminBootstrapStatus {
  requiresSetup: boolean;
  hasPasscodeLogin?: boolean;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export type AuthSelectedRole = UserRole;

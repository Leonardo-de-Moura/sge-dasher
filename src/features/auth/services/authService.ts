import { httpRequest } from '../../../shared/api/httpClient';
import type { User } from '../../../shared/types/common';
import type {
  AdminBootstrapRequest,
  AdminBootstrapStatus,
  AuthSessionResponse,
  EmailConfirmationResult,
  LoginRequest,
  RegisterStudentRequest,
  RegisterTeacherRequest,
  ResetPasswordRequest,
} from '../types/auth.types';

export const authService = {
  login: (credentials: LoginRequest): Promise<AuthSessionResponse> =>
    httpRequest<AuthSessionResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  refresh: (): Promise<AuthSessionResponse> =>
    httpRequest<AuthSessionResponse>('/auth/refresh', {
      method: 'POST',
    }),

  logout: (): Promise<void> =>
    httpRequest<void>('/auth/logout', {
      method: 'POST',
    }),

  registerStudent: (data: RegisterStudentRequest): Promise<User> =>
    httpRequest<User>('/auth/register/student', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  registerTeacher: (data: RegisterTeacherRequest): Promise<User> =>
    httpRequest<User>('/auth/register/teacher', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  confirmEmail: (token: string): Promise<EmailConfirmationResult> =>
    httpRequest<EmailConfirmationResult>('/auth/confirm-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }),

  requestConfirmationEmail: (email: string): Promise<void> =>
    httpRequest<void>('/auth/confirmation-email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  getProfile: (): Promise<User> => httpRequest<User>('/auth/profile'),

  forgotPassword: (email: string): Promise<void> =>
    httpRequest<void>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: ResetPasswordRequest): Promise<void> =>
    httpRequest<void>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminBootstrapStatus: (): Promise<AdminBootstrapStatus> =>
    httpRequest<AdminBootstrapStatus>('/auth/admin-bootstrap-status'),

  bootstrapAdmin: (payload: AdminBootstrapRequest): Promise<AuthSessionResponse> =>
    httpRequest<AuthSessionResponse>('/auth/admin-bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

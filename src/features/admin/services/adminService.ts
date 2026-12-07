import { httpRequest } from '../../../shared/api/httpClient';
import { normalizeRole } from '../../../shared/config/roles';
import type { PaginatedResult, User, UserRole } from '../../../shared/types/common';
import { mapRawEventToItem } from '../../eventos/services/eventsService';
import type { UpdateEventRequest } from '../../eventos/types/event.types';
import type {
  AdminCertificateItem,
  AdminEventItem,
  AdminMetrics,
  EventCapacityDiscrepancy,
  AdminUserSummary,
  AdminUsersFilter,
  AuditLogEntry,
} from '../types/admin.types';

function mapUserSummary(u: AdminUserSummary): AdminUserSummary {
  return {
    ...u,
    role: normalizeRole(u.role),
  };
}

export const adminService = {
  getMetrics: (): Promise<AdminMetrics> =>
    httpRequest<AdminMetrics>('/admin/metricas'),

  getCapacityDiscrepancies: (): Promise<EventCapacityDiscrepancy[]> =>
    httpRequest<EventCapacityDiscrepancy[]>('/admin/auditoria/vagas'),

  getUsers: async (filter: AdminUsersFilter = {}): Promise<PaginatedResult<AdminUserSummary>> => {
    const query = new URLSearchParams();
    if (filter.search) query.append('search', filter.search);
    if (filter.role && filter.role !== 'Todos') query.append('role', filter.role);
    if (filter.status && filter.status !== 'Todos') query.append('status', filter.status);
    if (filter.page) query.append('page', String(filter.page));
    if (filter.pageSize) query.append('pageSize', String(filter.pageSize));

    const qs = query.toString();
    const res = await httpRequest<PaginatedResult<AdminUserSummary>>(
      qs ? `/admin/usuarios?${qs}` : '/admin/usuarios'
    );
    return {
      ...res,
      items: res.items.map(mapUserSummary),
    };
  },

  getUserById: async (id: string): Promise<AdminUserSummary> => {
    const res = await httpRequest<AdminUserSummary>(`/admin/usuarios/${encodeURIComponent(id)}`);
    return mapUserSummary(res);
  },

  updateUserRole: async (id: string, role: UserRole): Promise<User> => {
    const res = await httpRequest<User>(`/admin/usuarios/${encodeURIComponent(id)}/papel`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    return { ...res, role: normalizeRole(res.role) };
  },

  updateUserStatus: async (id: string, isActive: boolean): Promise<User> => {
    const res = await httpRequest<User>(`/admin/usuarios/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
    return { ...res, role: normalizeRole(res.role) };
  },

  sendConfirmationEmail: (id: string): Promise<{ sentTo: string; sentAt: string }> =>
    httpRequest<{ sentTo: string; sentAt: string }>(
      `/admin/usuarios/${encodeURIComponent(id)}/confirmation-email`,
      { method: 'POST' }
    ),

  getEvents: async (params?: { search?: string; status?: string }): Promise<AdminEventItem[]> => {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status && params.status !== 'Todos') query.append('status', params.status);
    const qs = query.toString();
    const raw = await httpRequest<Parameters<typeof mapRawEventToItem>[0][]>(
      qs ? `/admin/eventos?${qs}` : '/admin/eventos'
    );
    return raw.map(mapRawEventToItem);
  },

  updateEvent: async (id: string, data: UpdateEventRequest): Promise<AdminEventItem> => {
    const raw = await httpRequest<Parameters<typeof mapRawEventToItem>[0]>(
      `/admin/eventos/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
    return mapRawEventToItem(raw);
  },

  cancelEvent: async (id: string): Promise<AdminEventItem> => {
    const raw = await httpRequest<Parameters<typeof mapRawEventToItem>[0]>(
      `/admin/eventos/${encodeURIComponent(id)}/cancelar`,
      { method: 'PATCH' }
    );
    return mapRawEventToItem(raw);
  },

  deleteEvent: (id: string): Promise<void> =>
    httpRequest<void>(`/admin/eventos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getCertificates: (params?: { search?: string; status?: string }): Promise<AdminCertificateItem[]> => {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.status && params.status !== 'Todos') query.append('status', params.status);
    const qs = query.toString();
    return httpRequest<AdminCertificateItem[]>(qs ? `/admin/certificados?${qs}` : '/admin/certificados');
  },

  revokeCertificate: (id: string): Promise<AdminCertificateItem> =>
    httpRequest<AdminCertificateItem>(`/admin/certificados/${encodeURIComponent(id)}/revogar`, {
      method: 'PATCH',
    }),

  reissueCertificate: (id: string): Promise<AdminCertificateItem> =>
    httpRequest<AdminCertificateItem>(`/admin/certificados/${encodeURIComponent(id)}/reemitir`, {
      method: 'POST',
    }),

  getAuditLogs: (limit = 50): Promise<AuditLogEntry[]> =>
    httpRequest<AuditLogEntry[]>(`/admin/auditoria?limit=${limit}`),
};

import type { User, UserRole } from '../../../shared/types/common';
import type { EventItem } from '../../eventos/types/event.types';

export interface AdminMetrics {
  totalUsers: number;
  usersByRole: Record<UserRole, number>;
  activeUsers: number;
  inactiveUsers: number;
  totalEvents: number;
  activeEvents: number;
  totalRegistrations: number;
  confirmedParticipants: number;
  pendingRegistrations: number;
  occupiedSlots: number;
  issuedCertificates: number;
  revokedCertificates: number;
}

export interface EventCapacityDiscrepancy {
  eventId: string;
  eventTitle: string;
  eventStatus: string;
  totalSlots: number;
  storedOccupiedSlots: number;
  calculatedOccupiedSlots: number;
  difference: number;
}

export interface AdminUserSummary extends User {
  registrationsCount?: number;
  certificatesCount?: number;
}

export interface AdminUsersFilter {
  search?: string;
  role?: 'Todos' | UserRole;
  status?: 'Todos' | 'Ativo' | 'Inativo';
  page?: number;
  pageSize?: number;
}

export type AdminEventItem = EventItem;

export interface AdminCertificateItem {
  id: string;
  userId: string;
  eventId: string;
  eventTitle: string;
  issueDate: string;
  workload: string;
  validationCode: string;
  participantName: string;
  participantEmail: string;
  status: 'Valido' | 'Revogado';
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetLabel: string;
  createdAt: string;
}

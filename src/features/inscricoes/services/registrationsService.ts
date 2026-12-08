import { httpRequest } from '../../../shared/api/httpClient';
import type { PaginatedResult } from '../../../shared/types/common';
import type { Registration, StudentParticipation, TicketDetails } from '../types/registration.types';

export const registrationsService = {
  register: (eventId: string): Promise<Registration> =>
    httpRequest<Registration>('/registrations', {
      method: 'POST',
      body: JSON.stringify({ eventId }),
    }),

  getMyRegistrations: (): Promise<Registration[]> =>
    httpRequest<Registration[]>('/registrations/my'),

  getMyParticipations: (page = 1, pageSize = 20): Promise<PaginatedResult<StudentParticipation>> =>
    httpRequest<PaginatedResult<StudentParticipation>>(`/registrations/my/participations?page=${page}&pageSize=${pageSize}`),

  getTicket: (registrationId: string): Promise<TicketDetails> =>
    httpRequest<TicketDetails>(`/registrations/${encodeURIComponent(registrationId)}/ticket`),

  cancelRegistration: (registrationId: string): Promise<Registration> =>
    httpRequest<Registration>(`/registrations/${encodeURIComponent(registrationId)}/cancel`, {
      method: 'PATCH',
    }),
};

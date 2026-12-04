import { httpRequest } from '../../../shared/api/httpClient';
import type { Registration, TicketDetails } from '../types/registration.types';

export const registrationsService = {
  register: (eventId: string): Promise<Registration> =>
    httpRequest<Registration>('/registrations', {
      method: 'POST',
      body: JSON.stringify({ eventId }),
    }),

  getMyRegistrations: (): Promise<Registration[]> =>
    httpRequest<Registration[]>('/registrations/my'),

  getTicket: (registrationId: string): Promise<TicketDetails> =>
    httpRequest<TicketDetails>(`/registrations/${encodeURIComponent(registrationId)}/ticket`),

  cancelRegistration: (registrationId: string): Promise<Registration> =>
    httpRequest<Registration>(`/registrations/${encodeURIComponent(registrationId)}/cancel`, {
      method: 'PATCH',
    }),
};

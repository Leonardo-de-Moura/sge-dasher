import { httpRequest } from '../../../shared/api/httpClient';
import type { CheckInResult, ParticipantAttendance } from '../types/registration.types';

export const attendanceService = {
  getEventAttendance: (eventId: string): Promise<ParticipantAttendance[]> =>
    httpRequest<ParticipantAttendance[]>(`/attendance/event/${encodeURIComponent(eventId)}`),

  updateAttendance: (
    id: string,
    status: 'presente' | 'ausente' | 'pendente'
  ): Promise<ParticipantAttendance> =>
    httpRequest<ParticipantAttendance>(`/attendance/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  bulkUpdateAttendance: (
    eventId: string,
    attendances: Array<{ id: string; status: 'presente' | 'ausente' | 'pendente' }>
  ): Promise<void> =>
    httpRequest<void>('/attendance/bulk', {
      method: 'POST',
      body: JSON.stringify({ eventId, attendances }),
    }),

  checkInWithQrCode: (token: string, name: string, email: string): Promise<CheckInResult> =>
    httpRequest<CheckInResult>('/attendance/check-in', {
      method: 'POST',
      body: JSON.stringify({ token, name, email }),
    }),
};

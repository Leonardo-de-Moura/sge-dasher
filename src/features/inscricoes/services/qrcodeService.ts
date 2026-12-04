import { httpRequest } from '../../../shared/api/httpClient';
import type { EventQrCodeData } from '../types/registration.types';

export const qrcodeService = {
  generateEventQrCode: (eventId: string, forceGenerate = false): Promise<EventQrCodeData> =>
    httpRequest<EventQrCodeData>(`/events/${encodeURIComponent(eventId)}/qrcode`, {
      method: 'POST',
      body: JSON.stringify({ forceGenerate }),
    }),

  getEventQrCode: (eventId: string): Promise<EventQrCodeData> =>
    httpRequest<EventQrCodeData>(`/events/${encodeURIComponent(eventId)}/qrcode`),
};

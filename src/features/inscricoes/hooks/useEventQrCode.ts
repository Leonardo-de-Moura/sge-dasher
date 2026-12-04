import { useCallback, useEffect, useState } from 'react';
import { qrcodeService } from '../services/qrcodeService';
import type { EventQrCodeData } from '../types/registration.types';

export function useEventQrCode(eventId: string) {
  const [qrData, setQrData] = useState<EventQrCodeData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadExisting = useCallback(async () => {
    if (!eventId) {
      setQrData(null);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const existing = await qrcodeService.getEventQrCode(eventId);
      setQrData(existing);
    } catch {
      setQrData(null);
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void loadExisting();
  }, [loadExisting]);

  const generate = useCallback(
    async (forceGenerate = false) => {
      if (!eventId) return null;
      try {
        setIsLoading(true);
        setError(null);
        const created = await qrcodeService.generateEventQrCode(eventId, forceGenerate);
        setQrData(created);
        return created;
      } catch (err: unknown) {
        const message = (err as Error).message || 'Não foi possível gerar o QR Code.';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [eventId]
  );

  return { qrData, isLoading, error, generate, reload: loadExisting };
}

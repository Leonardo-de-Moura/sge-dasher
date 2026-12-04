import { useCallback, useEffect, useState } from 'react';
import { registrationsService } from '../services/registrationsService';
import type { Registration } from '../types/registration.types';

export function useMyRegistrations() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await registrationsService.getMyRegistrations();
      setRegistrations(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar inscrições.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { registrations, setRegistrations, isLoading, error, reload };
}

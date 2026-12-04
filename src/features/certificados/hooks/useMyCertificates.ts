import { useCallback, useEffect, useState } from 'react';
import { certificatesService } from '../services/certificatesService';
import type { CertificateItem } from '../types/certificate.types';

export function useMyCertificates() {
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await certificatesService.getMyCertificates();
      setCertificates(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar certificados.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { certificates, isLoading, error, reload };
}

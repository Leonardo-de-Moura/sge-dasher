import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { AdminCertificateItem } from '../types/admin.types';

export function useAdminCertificates() {
  const [certificates, setCertificates] = useState<AdminCertificateItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await adminService.getCertificates({ search, status: statusFilter });
      setCertificates(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar certificados.');
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    certificates,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    reload,
  };
}

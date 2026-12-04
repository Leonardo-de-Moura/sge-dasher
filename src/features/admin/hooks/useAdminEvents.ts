import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { AdminEventItem } from '../types/admin.types';

export function useAdminEvents() {
  const [events, setEvents] = useState<AdminEventItem[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await adminService.getEvents({ search, status: statusFilter });
      setEvents(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar eventos.');
    } finally {
      setIsLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    events,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    reload,
  };
}

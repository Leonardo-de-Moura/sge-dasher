import { useCallback, useEffect, useState } from 'react';
import type { UserRole } from '../../../shared/types/common';
import { adminService } from '../services/adminService';
import type { AdminUserSummary, AdminUsersFilter } from '../types/admin.types';

export function useAdminUsers() {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<AdminUsersFilter>({
    search: '',
    role: 'Todos',
    status: 'Todos',
    page: 1,
    pageSize: 8,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await adminService.getUsers(filter);
      setUsers(res.items);
      setTotal(res.total);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao listar usuários.');
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const setSearch = (search: string) =>
    setFilter((prev) => ({ ...prev, search, page: 1 }));

  const setRoleFilter = (role: 'Todos' | UserRole) =>
    setFilter((prev) => ({ ...prev, role, page: 1 }));

  const setStatusFilter = (status: 'Todos' | 'Ativo' | 'Inativo') =>
    setFilter((prev) => ({ ...prev, status, page: 1 }));

  const setPage = (page: number) =>
    setFilter((prev) => ({ ...prev, page }));

  return {
    users,
    total,
    filter,
    isLoading,
    error,
    reload,
    setSearch,
    setRoleFilter,
    setStatusFilter,
    setPage,
  };
}

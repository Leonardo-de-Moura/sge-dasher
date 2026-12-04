import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { AuditLogEntry } from '../types/admin.types';

export function useAdminAudit() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await adminService.getAuditLogs(100);
      setLogs(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar histórico de auditoria.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { logs, isLoading, error, reload };
}

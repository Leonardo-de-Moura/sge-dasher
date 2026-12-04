import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { AdminMetrics, AuditLogEntry } from '../types/admin.types';

export function useAdminDashboard() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [recentAudit, setRecentAudit] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [metricsData, auditData] = await Promise.all([
        adminService.getMetrics(),
        adminService.getAuditLogs(5),
      ]);
      setMetrics(metricsData);
      setRecentAudit(auditData);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar métricas administrativas.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { metrics, recentAudit, isLoading, error, reload };
}

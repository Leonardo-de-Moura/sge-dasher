import { useCallback, useEffect, useState } from 'react';
import { adminService } from '../services/adminService';
import type { AdminMetrics, AuditLogEntry, EventCapacityDiscrepancy } from '../types/admin.types';

export function useAdminDashboard() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [recentAudit, setRecentAudit] = useState<AuditLogEntry[]>([]);
  const [capacityDiscrepancies, setCapacityDiscrepancies] = useState<EventCapacityDiscrepancy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [metricsData, auditData, capacityData] = await Promise.all([
        adminService.getMetrics(),
        adminService.getAuditLogs(5),
        adminService.getCapacityDiscrepancies(),
      ]);
      setMetrics(metricsData);
      setRecentAudit(auditData);
      setCapacityDiscrepancies(capacityData);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar métricas administrativas.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { metrics, recentAudit, capacityDiscrepancies, isLoading, error, reload };
}

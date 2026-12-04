import React from 'react';
import { RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { TableSkeleton } from '../../../shared/ui/Skeleton';
import { Table, type TableColumn } from '../../../shared/ui/Table';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useAdminAudit } from '../hooks/useAdminAudit';
import type { AuditLogEntry } from '../types/admin.types';

export const AdminAuditPage: React.FC = () => {
  const { logs, isLoading, error, reload } = useAdminAudit();

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'action',
      header: 'Ação',
      render: (entry) => <Badge variant="admin">{entry.action}</Badge>,
    },
    {
      key: 'target',
      header: 'Recurso afetado',
      render: (entry) => (
        <div>
          <p className="font-bold text-gray-900">{entry.targetLabel}</p>
          <p className="text-[11px] text-gray-500">{entry.targetType}</p>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Responsável',
      render: (entry) => (
        <div>
          <p className="font-semibold text-gray-800">{entry.actorName}</p>
          <p className="text-[11px] text-gray-500">{entry.actorEmail}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Data e Hora',
      align: 'right',
      render: (entry) => (
        <span className="text-xs text-gray-600">{formatDateTimePtBr(entry.createdAt)}</span>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Auditoria Administrativa"
      subtitle="Registro somente leitura das ações críticas realizadas pelos administradores"
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className="w-4 h-4" />}
            onClick={() => void reload()}
          >
            Atualizar registros
          </Button>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : error ? (
          <EmptyState
            title="Erro ao carregar auditoria"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <Table
            data={logs}
            columns={columns}
            keyExtractor={(entry) => entry.id}
            ariaLabel="Log de auditoria administrativa"
            emptyState={
              <EmptyState
                title="Nenhum evento de auditoria registrado"
                description="Alterações de papéis, moderação de eventos e revogação de certificados aparecerão aqui."
              />
            }
          />
        )}
      </div>
    </DashboardLayout>
  );
};

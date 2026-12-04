import React, { useState } from 'react';
import { Ban, RefreshCw, Search } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { ConfirmModal } from '../../../shared/ui/Modal';
import { Select } from '../../../shared/ui/Select';
import { TableSkeleton } from '../../../shared/ui/Skeleton';
import { Table, type TableColumn } from '../../../shared/ui/Table';
import { useToast } from '../../../shared/ui/Toast';
import { useAdminCertificates } from '../hooks/useAdminCertificates';
import { adminService } from '../services/adminService';
import type { AdminCertificateItem } from '../types/admin.types';

export const AdminCertificatesPage: React.FC = () => {
  const toast = useToast();
  const {
    certificates,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    isLoading,
    error,
    reload,
  } = useAdminCertificates();

  const [pendingAction, setPendingAction] = useState<{
    type: 'revoke' | 'reissue';
    cert: AdminCertificateItem;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleConfirm = async () => {
    if (!pendingAction) return;
    try {
      setIsBusy(true);
      if (pendingAction.type === 'revoke') {
        await adminService.revokeCertificate(pendingAction.cert.id);
        toast.success('Certificado revogado com registro em auditoria.');
      } else {
        const reissued = await adminService.reissueCertificate(pendingAction.cert.id);
        toast.success(`Certificado reemitido: ${reissued.validationCode}`);
      }
      setPendingAction(null);
      await reload();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível atualizar o certificado.');
    } finally {
      setIsBusy(false);
    }
  };

  const columns: TableColumn<AdminCertificateItem>[] = [
    {
      key: 'code',
      header: 'Código de Validação',
      render: (c) => (
        <div>
          <p className="font-mono text-xs font-bold text-gray-900">{c.validationCode}</p>
          <p className="text-[11px] text-gray-500">Emitido em {c.issueDate}</p>
        </div>
      ),
    },
    {
      key: 'participant',
      header: 'Participante / Evento',
      render: (c) => (
        <div>
          <p className="font-bold text-gray-900">{c.participantName}</p>
          <p className="text-[11px] text-gray-500 truncate max-w-[240px]">{c.eventTitle}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <Badge variant={c.status === 'Valido' ? 'success' : 'danger'}>
          {c.status === 'Valido' ? 'Válido' : 'Revogado'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Supervisão',
      align: 'right',
      render: (c) => (
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          {c.status === 'Valido' && (
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Ban className="w-3.5 h-3.5" />}
              onClick={() => setPendingAction({ type: 'revoke', cert: c })}
            >
              Revogar
            </Button>
          )}
          <Button
            variant="admin"
            size="sm"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => setPendingAction({ type: 'reissue', cert: c })}
          >
            Reemitir
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Supervisão de Certificados"
      subtitle="Consulte códigos de autenticidade, revogue documentos ou emita segunda via"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-8">
            <Input
              label="Buscar por código, participante ou evento"
              placeholder="Ex.: IFCE-CED-2026-CERT..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              label="Situação"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'Todos', label: 'Todos' },
                { value: 'Valido', label: 'Somente válidos' },
                { value: 'Revogado', label: 'Somente revogados' },
              ]}
            />
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : error ? (
          <EmptyState
            title="Erro ao listar certificados"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <Table
            data={certificates}
            columns={columns}
            keyExtractor={(c) => c.id}
            ariaLabel="Lista global de certificados"
            emptyState={
              <EmptyState
                title="Nenhum certificado encontrado"
                description="Ajuste o código buscado ou o filtro de situação."
              />
            }
          />
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirm}
        title={pendingAction?.type === 'revoke' ? 'Revogar certificado' : 'Reemitir certificado'}
        message={
          pendingAction?.type === 'revoke'
            ? `Revogar o certificado ${pendingAction.cert.validationCode} de ${pendingAction.cert.participantName}? Ele deixará de constar como válido na verificação pública.`
            : `Gerar um novo código de validação para ${pendingAction?.cert.participantName || ''}?`
        }
        confirmLabel={pendingAction?.type === 'revoke' ? 'Confirmar revogação' : 'Reemitir agora'}
        variant={pendingAction?.type === 'revoke' ? 'danger' : 'admin'}
        isLoading={isBusy}
      />
    </DashboardLayout>
  );
};

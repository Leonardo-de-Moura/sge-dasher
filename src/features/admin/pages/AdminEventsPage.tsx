import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, Edit3, PlusCircle, Search, Trash2, Users } from 'lucide-react';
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
import { useAdminEvents } from '../hooks/useAdminEvents';
import { adminService } from '../services/adminService';
import type { AdminEventItem } from '../types/admin.types';

export const AdminEventsPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { events, search, setSearch, statusFilter, setStatusFilter, isLoading, error, reload } =
    useAdminEvents();

  const [pendingAction, setPendingAction] = useState<{
    type: 'cancel' | 'delete';
    event: AdminEventItem;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleConfirm = async () => {
    if (!pendingAction) return;
    try {
      setIsBusy(true);
      if (pendingAction.type === 'cancel') {
        await adminService.cancelEvent(pendingAction.event.id);
        toast.success(`Evento "${pendingAction.event.title}" cancelado.`);
      } else {
        await adminService.deleteEvent(pendingAction.event.id);
        toast.success(`Evento "${pendingAction.event.title}" excluído permanentemente.`);
      }
      setPendingAction(null);
      await reload();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível concluir a moderação do evento.');
    } finally {
      setIsBusy(false);
    }
  };

  const columns: TableColumn<AdminEventItem>[] = [
    {
      key: 'title',
      header: 'Evento',
      render: (ev) => (
        <div>
          <p className="font-bold text-gray-900 max-w-[260px] truncate">{ev.title}</p>
          <p className="text-[11px] text-gray-500">
            {ev.category} · {ev.startDate} · Responsável: {ev.organizerName || 'Docente IFCE'}
          </p>
        </div>
      ),
    },
    {
      key: 'slots',
      header: 'Vagas',
      render: (ev) => (
        <span className="font-semibold text-gray-700">
          {ev.status === 'Cancelado' ? `${ev.enrolledSlots} inscrições históricas` : `${ev.enrolledSlots} / ${ev.totalSlots} vagas ocupadas`}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (ev) => (
        <Badge
          variant={
            ev.status === 'Aberto'
              ? 'success'
              : ev.status === 'Cancelado'
              ? 'danger'
              : 'neutral'
          }
        >
          {ev.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Moderação',
      align: 'right',
      render: (ev) => (
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            aria-label={`Inscritos de ${ev.title}`}
            onClick={() => navigate(`/admin/eventos/inscritos?eventId=${encodeURIComponent(ev.id)}`)}
            leftIcon={<Users className="w-4 h-4" />}
          >
            Inscrições confirmadas ({ev.enrolledSlots})
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Edit3 className="w-3.5 h-3.5" />}
            onClick={() => navigate(`/professor/editar-evento/${ev.id}`)}
          >
            Editar
          </Button>
          {ev.status !== 'Cancelado' && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Ban className="w-3.5 h-3.5" />}
              onClick={() => setPendingAction({ type: 'cancel', event: ev })}
            >
              Cancelar
            </Button>
          )}
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={() => setPendingAction({ type: 'delete', event: ev })}
          >
            Excluir
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Moderação Global de Eventos"
      subtitle="Edite, cancele ou remova qualquer evento da plataforma independentemente do organizador"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <Input
              label="Buscar evento ou organizador"
              placeholder="Título, local ou nome do docente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: 'Todos', label: 'Todos os status' },
                { value: 'Aberto', label: 'Abertos' },
                { value: 'Esgotado', label: 'Esgotados' },
                { value: 'Encerrado', label: 'Encerrados' },
                { value: 'Cancelado', label: 'Cancelados' },
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <Button
              variant="admin"
              fullWidth
              leftIcon={<PlusCircle className="w-4 h-4" />}
              onClick={() => navigate('/professor/criar-evento')}
            >
              Criar evento
            </Button>
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : error ? (
          <EmptyState
            title="Erro ao carregar eventos"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <Table
            data={events}
            columns={columns}
            keyExtractor={(ev) => ev.id}
            ariaLabel="Tabela global de eventos"
            emptyState={
              <EmptyState
                title="Nenhum evento localizado"
                description="Ajuste o filtro de busca ou status para visualizar eventos."
              />
            }
          />
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={handleConfirm}
        title={pendingAction?.type === 'cancel' ? 'Cancelar evento' : 'Excluir evento'}
        message={
          pendingAction?.type === 'cancel'
            ? `Deseja marcar o evento "${pendingAction.event.title}" como Cancelado?`
            : `Deseja excluir permanentemente o evento "${pendingAction?.event.title || ''}"?`
        }
        confirmLabel={pendingAction?.type === 'cancel' ? 'Cancelar evento' : 'Excluir definitivamente'}
        variant="danger"
        isLoading={isBusy}
      />
    </DashboardLayout>
  );
};

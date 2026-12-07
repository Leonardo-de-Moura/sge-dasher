import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, Edit3, PlusCircle, QrCode, Search, Trash2, Users } from 'lucide-react';
import { can } from '../../../shared/config/roles';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { ConfirmModal } from '../../../shared/ui/Modal';
import { TableSkeleton } from '../../../shared/ui/Skeleton';
import { Table, type TableColumn } from '../../../shared/ui/Table';
import { useToast } from '../../../shared/ui/Toast';
import { useAuth } from '../../auth/context/AuthContext';
import { useManagedEvents } from '../hooks/useEvents';
import { eventsService } from '../services/eventsService';
import type { EventItem } from '../types/event.types';

export const TeacherManagePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { events, setEvents, isLoading, error, reload } = useManagedEvents();

  const [searchTerm, setSearchTerm] = useState('');
  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.title.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q)
    );
  }, [events, searchTerm]);

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    try {
      setIsDeleting(true);
      await eventsService.deleteEvent(eventToDelete.id);
      setEvents((prev) => prev.filter((item) => item.id !== eventToDelete.id));
      toast.success(`Evento "${eventToDelete.title}" excluído.`);
      setEventToDelete(null);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível excluir o evento.');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: TableColumn<EventItem>[] = [
    {
      key: 'title',
      header: 'Evento',
      render: (ev) => (
        <div className="min-w-0">
          <p className="font-bold text-gray-900 truncate max-w-[260px]">{ev.title}</p>
          <p className="text-[11px] text-gray-500">
            {ev.category} · {ev.modality} · {ev.startDate}
          </p>
        </div>
      ),
    },
    {
      key: 'slots',
      header: 'Inscritos',
      render: (ev) => (
        <span className="font-semibold text-gray-700">
          {ev.status === 'Cancelado' ? `${ev.enrolledSlots} históricas` : `${ev.enrolledSlots} / ${ev.totalSlots}`}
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
      header: 'Ações',
      align: 'right',
      render: (ev) => (
        <div className="flex items-center justify-end gap-1.5 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            aria-label={`Inscritos de ${ev.title}`}
            onClick={() => navigate(`/professor/presencas?eventId=${encodeURIComponent(ev.id)}`)}
            leftIcon={<Users className="w-4 h-4" />}
          >
            Inscrições confirmadas ({ev.enrolledSlots})
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Presenças de ${ev.title}`}
            onClick={() => navigate(`/professor/presencas?eventId=${ev.id}`)}
            leftIcon={<CheckSquare className="w-4 h-4" />}
          >
            Presenças
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`QR Code de ${ev.title}`}
            onClick={() => navigate(`/professor/qrcode?eventId=${ev.id}`)}
            leftIcon={<QrCode className="w-4 h-4" />}
          >
            QR
          </Button>
          {can(user, 'evento:editar', { ownerId: ev.organizerId }) && (
            <Button
              variant="outline"
              size="sm"
              aria-label={`Editar ${ev.title}`}
              onClick={() => navigate(`/professor/editar-evento/${ev.id}`)}
              leftIcon={<Edit3 className="w-4 h-4" />}
            >
              Editar
            </Button>
          )}
          {can(user, 'evento:excluir', { ownerId: ev.organizerId }) && (
            <Button
              variant="danger"
              size="sm"
              aria-label={`Excluir ${ev.title}`}
              onClick={() => setEventToDelete(ev)}
              leftIcon={<Trash2 className="w-4 h-4" />}
            >
              Excluir
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Gerenciar Eventos"
      subtitle="Edite detalhes, acompanhe inscritos, gere QR Codes e controle presenças"
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 bg-white rounded-3xl border border-gray-200 p-4 sm:p-5">
          <div className="flex-1">
            <Input
              label="Filtrar eventos"
              placeholder="Buscar por título, categoria ou local..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <Button
            variant="primary"
            onClick={() => navigate('/professor/criar-evento')}
            leftIcon={<PlusCircle className="w-4 h-4" />}
          >
            Novo evento
          </Button>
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
            data={filteredEvents}
            columns={columns}
            keyExtractor={(ev) => ev.id}
            ariaLabel="Lista de eventos gerenciados"
            emptyState={
              <EmptyState
                title="Nenhum evento encontrado"
                description="Crie um novo evento ou limpe o filtro de busca."
                actionLabel="Criar evento"
                onAction={() => navigate('/professor/criar-evento')}
              />
            }
          />
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Excluir evento"
        message={`Tem certeza que deseja excluir "${eventToDelete?.title || ''}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir evento"
        variant="danger"
        isLoading={isDeleting}
      />
    </DashboardLayout>
  );
};

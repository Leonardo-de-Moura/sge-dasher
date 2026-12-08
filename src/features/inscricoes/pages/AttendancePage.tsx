import { Card } from '../../../shared/ui/Card';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Search, X } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { Select } from '../../../shared/ui/Select';
import { TableSkeleton } from '../../../shared/ui/Skeleton';
import { Table, type TableColumn } from '../../../shared/ui/Table';
import { useToast } from '../../../shared/ui/Toast';
import { useEvents } from '../../eventos/hooks/useEvents';
import { useAttendance } from '../hooks/useAttendance';
import { attendanceService } from '../services/attendanceService';
import type { ParticipantAttendance } from '../types/registration.types';

export const AttendancePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const { events, isLoading: loadingEvents } = useEvents();

  const [selectedEventId, setSelectedEventId] = useState<string>(searchParams.get('eventId') || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  const { attendances, setAttendances, isLoading, error, reload } = useAttendance(selectedEventId);
  const selectedEvent = events.find((event) => event.id === selectedEventId);
  const eventEndTime = selectedEvent?.rawEndDate || selectedEvent?.endDate;
  const canDecidePresence = Boolean(
    selectedEvent && selectedEvent.status !== 'Cancelado' && eventEndTime && currentTime >= Date.parse(eventEndTime)
  );

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return attendances;
    return attendances.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.matricula.toLowerCase().includes(q)
    );
  }, [attendances, searchTerm]);

  const handleUpdateOne = async (id: string, status: ParticipantAttendance['status']) => {
    if (!canDecidePresence || isSaving) return;
    try {
      setIsSaving(true);
      const updated = await attendanceService.updateAttendance(id, status);
      setAttendances((prev) => prev.map((item) => (item.id === id ? updated : item)));
      toast.success(status === 'presente' ? 'Presença aprovada.' : 'Presença rejeitada ou marcada como ausente.');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível atualizar esta presença.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleBulkDecision = async (status: 'presente' | 'ausente') => {
    if (!selectedEventId) return;
    if (!canDecidePresence) {
      toast.error('A aprovação das presenças estará disponível após o encerramento do evento.');
      return;
    }
    const waiting = attendances.filter((item) => item.status === 'pendente' && item.checkInAt);
    if (waiting.length === 0) {
      toast.error('Não há check-ins aguardando decisão neste evento.');
      return;
    }
    try {
      setIsSaving(true);
      await attendanceService.bulkUpdateAttendance(
        selectedEventId,
        waiting.map((item) => ({ id: item.id, status }))
      );
      toast.success(status === 'presente' ? 'Check-ins pendentes aprovados.' : 'Check-ins pendentes rejeitados.');
      await reload();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Erro ao salvar presenças.');
    } finally {
      setIsSaving(false);
    }
  };

  const columns: TableColumn<ParticipantAttendance>[] = [
    {
      key: 'participant',
      header: 'Participante',
      render: (item) => (
        <div>
          <p className="font-bold text-gray-900">{item.name}</p>
          <p className="text-[11px] text-gray-500">{item.email}</p>
          <Badge variant={item.registrationStatus === 'confirmado' ? 'success' : 'warning'} className="mt-1">
            Inscrição {item.registrationStatus}
          </Badge>
        </div>
      ),
    },
    {
      key: 'matricula',
      header: 'Matrícula',
      render: (item) => <span className="font-mono text-xs text-gray-600">{item.matricula}</span>,
    },
    {
      key: 'status',
      header: 'Presença',
      render: (item) => {
        const awaitingApproval = item.status === 'pendente' && Boolean(item.checkInAt);
        const label = item.status === 'presente'
          ? 'Presença aprovada'
          : item.status === 'ausente'
            ? item.checkInAt ? 'Presença rejeitada' : 'Ausente'
            : awaitingApproval ? 'Aguardando aprovação' : 'Sem presença registrada';
        return (
          <div className="space-y-1">
            <Badge variant={item.status === 'presente' ? 'success' : item.status === 'ausente' ? 'danger' : 'warning'}>
              {label}
            </Badge>
            {item.checkInAt && <p className="text-[11px] text-gray-500">Check-in: {new Date(item.checkInAt).toLocaleString('pt-BR')}</p>}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Frequência',
      align: 'right',
      render: (item) => (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleUpdateOne(item.id, 'presente')}
            disabled={!canDecidePresence || isSaving}
            aria-label={`Marcar presença para ${item.name}`}
            aria-pressed={item.status === 'presente'}
            className={`min-w-[44px] min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              item.status === 'presente'
                ? 'bg-[#006A38] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Aprovar</span>
          </button>
          <button
            type="button"
            onClick={() => void handleUpdateOne(item.id, 'ausente')}
            disabled={!canDecidePresence || isSaving}
            aria-label={`Marcar ausência para ${item.name}`}
            aria-pressed={item.status === 'ausente'}
            className={`min-w-[44px] min-h-[44px] px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              item.status === 'ausente'
                ? 'bg-[#A62B26] text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Rejeitar / ausente</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Controle de Presenças"
      subtitle="Revise check-ins e aprove ou rejeite presenças após o encerramento"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <Select
              label="Evento"
              value={selectedEventId}
              disabled={loadingEvents || events.length === 0}
              onChange={(e) => setSelectedEventId(e.target.value)}
              options={
                events.length > 0
                  ? events.map((ev) => ({ value: ev.id, label: ev.title }))
                  : [{ value: '', label: 'Nenhum evento disponível' }]
              }
            />
          </div>
          <div className="md:col-span-4">
            <Input
              label="Buscar participante"
              placeholder="Nome, e-mail ou matrícula..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="md:col-span-3 flex flex-col sm:flex-row md:flex-col xl:flex-row gap-2">
            <Button
              variant="primary"
              fullWidth
              disabled={!canDecidePresence || isSaving || !attendances.some((item) => item.status === 'pendente' && item.checkInAt)}
              isLoading={isSaving}
              leftIcon={<Check className="w-4 h-4" />}
              onClick={() => void handleBulkDecision('presente')}
            >
              Aprovar check-ins
            </Button>
            <Button
              variant="outline"
              fullWidth
              disabled={!canDecidePresence || isSaving || !attendances.some((item) => item.status === 'pendente' && item.checkInAt)}
              isLoading={isSaving}
              leftIcon={<X className="w-4 h-4" />}
              onClick={() => void handleBulkDecision('ausente')}
            >
              Rejeitar check-ins
            </Button>
          </div>
        </div>

        {selectedEventId && !loadingEvents && (
          <div className={`rounded-2xl border p-4 text-sm ${canDecidePresence ? 'border-green-200 bg-green-50 text-green-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
            {canDecidePresence
              ? 'O evento terminou. Check-ins por QR Code aguardam sua aprovação; somente presenças aprovadas liberam certificados.'
              : 'O QR Code registra presença durante o evento. A aprovação e a rejeição docente ficam disponíveis somente depois do encerramento.'}
          </div>
        )}

        {selectedEventId && !loadingEvents && (
          <Card padding="sm" className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-gray-500">Inscrições ativas neste evento</p>
              <p className="text-sm text-gray-600">Nome, e-mail institucional, matrícula e situação de presença.</p>
            </div>
            <p className="text-2xl font-extrabold text-gray-900" aria-live="polite">
              {isLoading ? '…' : attendances.length}
            </p>
          </Card>
        )}

        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : error ? (
          <EmptyState
            title="Erro ao carregar presenças"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <Table
            data={filteredList}
            columns={columns}
            keyExtractor={(item) => item.id}
            ariaLabel="Lista de presença do evento"
            emptyState={
              <EmptyState
                title="Nenhum participante inscrito"
                description="Assim que houver inscrições confirmadas para este evento, a lista aparecerá aqui."
              />
            }
          />
        )}
      </div>
    </DashboardLayout>
  );
};

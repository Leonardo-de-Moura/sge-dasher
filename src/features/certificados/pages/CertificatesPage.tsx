import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Send } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Select } from '../../../shared/ui/Select';
import { TableSkeleton } from '../../../shared/ui/Skeleton';
import { Table, type TableColumn } from '../../../shared/ui/Table';
import { useToast } from '../../../shared/ui/Toast';
import { useEvents } from '../../eventos/hooks/useEvents';
import { useAttendance } from '../../inscricoes/hooks/useAttendance';
import type { ParticipantAttendance } from '../../inscricoes/types/registration.types';
import { certificatesService } from '../services/certificatesService';

export const CertificatesPage: React.FC = () => {
  const toast = useToast();
  const { events, isLoading: loadingEvents } = useEvents();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [isIssuing, setIsIssuing] = useState(false);

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  const { attendances, isLoading, error, reload } = useAttendance(selectedEventId);

  const presentParticipants = useMemo(
    () => attendances.filter((a) => a.status === 'presente'),
    [attendances]
  );

  const pendingToIssue = useMemo(
    () => presentParticipants.filter((a) => !a.certificateIssued),
    [presentParticipants]
  );

  const handleIssueAll = async () => {
    if (!selectedEventId || pendingToIssue.length === 0) return;
    try {
      setIsIssuing(true);
      const res = await certificatesService.issueCertificates(
        selectedEventId,
        pendingToIssue.map((p) => p.id)
      );
      toast.success(`${res.totalIssued} certificado(s) emitido(s) com sucesso!`);
      await reload();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Falha ao emitir certificados.');
    } finally {
      setIsIssuing(false);
    }
  };

  const handleIssueSingle = async (participant: ParticipantAttendance) => {
    if (!selectedEventId) return;
    try {
      setIsIssuing(true);
      const res = await certificatesService.issueCertificates(selectedEventId, [participant.id]);
      toast.success(
        res.totalIssued > 0
          ? `Certificado emitido para ${participant.name}!`
          : 'Certificado já emitido anteriormente.'
      );
      await reload();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Erro ao emitir certificado.');
    } finally {
      setIsIssuing(false);
    }
  };

  const columns: TableColumn<ParticipantAttendance>[] = [
    {
      key: 'name',
      header: 'Participante',
      render: (item) => (
        <div>
          <p className="font-bold text-gray-900">{item.name}</p>
          <p className="text-[11px] text-gray-500">{item.email}</p>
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
      header: 'Certificado',
      render: (item) =>
        item.certificateIssued ? (
          <Badge variant="success">
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
            Emitido
          </Badge>
        ) : (
          <Badge variant="warning">Pendente</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Ação',
      align: 'right',
      render: (item) =>
        item.certificateIssued ? (
          <span className="text-xs font-semibold text-gray-500">Disponível ao discente</span>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={isIssuing}
            leftIcon={<Send className="w-3.5 h-3.5" />}
            onClick={() => handleIssueSingle(item)}
          >
            Emitir
          </Button>
        ),
    },
  ];

  return (
    <DashboardLayout
      title="Emissão de Certificados"
      subtitle="Emita certificados oficiais com código de validação para participantes presentes"
    >
      <div className="space-y-6">
        <Card padding="sm" className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-8">
            <Select
              label="Selecione o evento"
              value={selectedEventId}
              disabled={loadingEvents || events.length === 0}
              onChange={(e) => setSelectedEventId(e.target.value)}
              options={
                events.length > 0
                  ? events.map((ev) => ({ value: ev.id, label: ev.title }))
                  : [{ value: '', label: 'Nenhum evento encontrado' }]
              }
            />
          </div>
          <div className="md:col-span-4">
            <Button
              variant="primary"
              fullWidth
              disabled={pendingToIssue.length === 0}
              isLoading={isIssuing}
              leftIcon={<Award className="w-4 h-4" />}
              onClick={handleIssueAll}
            >
              Emitir pendentes ({pendingToIssue.length})
            </Button>
          </div>
        </Card>

        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : error ? (
          <EmptyState
            title="Erro ao carregar participantes"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <Table
            data={presentParticipants}
            columns={columns}
            keyExtractor={(item) => item.id}
            ariaLabel="Participantes aptos a certificado"
            emptyState={
              <EmptyState
                title="Nenhum participante com presença confirmada"
                description="Confirme a frequência na lista de presença para liberar a emissão de certificados."
              />
            }
          />
        )}
      </div>
    </DashboardLayout>
  );
};

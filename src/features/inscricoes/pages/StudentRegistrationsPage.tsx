import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ExternalLink, Ticket, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { ConfirmModal } from '../../../shared/ui/Modal';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import type { TicketData } from '../components/TicketCard';
import { TicketModal } from '../components/TicketModal';
import { useMyRegistrations } from '../hooks/useMyRegistrations';
import { registrationsService } from '../services/registrationsService';
import type { Registration } from '../types/registration.types';

export const StudentRegistrationsPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { registrations, isLoading, error, reload } = useMyRegistrations();

  const [activeTab, setActiveTab] = useState<'ativas' | 'canceladas'>('ativas');
  const [selectedTicket, setSelectedTicket] = useState<TicketData | null>(null);
  const [loadingTicketId, setLoadingTicketId] = useState<string | null>(null);
  const [regToCancel, setRegToCancel] = useState<Registration | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const visibleRegistrations = useMemo(() => {
    if (activeTab === 'canceladas') {
      return registrations.filter((r) => r.status === 'cancelado');
    }
    return registrations.filter((r) => r.status !== 'cancelado');
  }, [registrations, activeTab]);

  const handleOpenTicket = async (reg: Registration) => {
    try {
      setLoadingTicketId(reg.id);
      const details = await registrationsService.getTicket(reg.id);
      setSelectedTicket({
        id: details.id,
        organizer: details.organizer,
        year: details.year,
        eventTitle: details.eventTitle,
        eventDescription: details.eventDescription,
        date: details.date,
        time: details.time,
        location: details.location,
        statusLabel: details.statusLabel,
        ticketNumber: details.ticketNumber,
        participantName: details.participantName,
        participantMatricula: details.participantMatricula,
      });
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível carregar o ticket.');
    } finally {
      setLoadingTicketId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!regToCancel) return;
    try {
      setIsCancelling(true);
      await registrationsService.cancelRegistration(regToCancel.id);
      toast.success(`Inscrição em "${regToCancel.eventTitle}" cancelada.`);
      setRegToCancel(null);
      await reload();
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Falha ao cancelar inscrição.');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="Minhas Inscrições"
      subtitle="Consulte seus comprovantes digitais e gerencie vagas reservadas"
    >
      <div className="space-y-6">
        <div
          role="tablist"
          aria-label="Filtrar inscrições"
          className="inline-flex rounded-2xl bg-white border border-gray-200 p-1 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ativas'}
            onClick={() => setActiveTab('ativas')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'ativas'
                ? 'bg-[#006A38] text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Ativas ({registrations.filter((r) => r.status !== 'cancelado').length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'canceladas'}
            onClick={() => setActiveTab('canceladas')}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeTab === 'canceladas'
                ? 'bg-[#006A38] text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Canceladas ({registrations.filter((r) => r.status === 'cancelado').length})
          </button>
        </div>

        {isLoading ? (
          <CardSkeleton count={3} />
        ) : error ? (
          <EmptyState
            title="Erro ao carregar inscrições"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : visibleRegistrations.length === 0 ? (
          <EmptyState
            title={
              activeTab === 'ativas'
                ? 'Você ainda não possui inscrições ativas'
                : 'Nenhuma inscrição cancelada'
            }
            description={
              activeTab === 'ativas'
                ? 'Explore os eventos disponíveis no campus e garanta sua vaga.'
                : 'Inscrições canceladas aparecerão aqui.'
            }
            actionLabel={activeTab === 'ativas' ? 'Explorar eventos' : undefined}
            onAction={activeTab === 'ativas' ? () => navigate('/aluno/eventos') : undefined}
          />
        ) : (
          <div className="space-y-3">
            {visibleRegistrations.map((reg) => (
              <article
                key={reg.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant={
                        reg.status === 'confirmado'
                          ? 'success'
                          : reg.status === 'cancelado'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {reg.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-mono text-gray-500">{reg.ticketCode}</span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 truncate">{reg.eventTitle}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{reg.date}</span>
                  </p>
                  {reg.meetingUrl && reg.status === 'confirmado' && (
                    <a href={reg.meetingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#006A38] hover:underline">
                      <ExternalLink className="h-4 w-4" aria-hidden="true" /> Acessar reunião
                    </a>
                  )}
                </div>

                {reg.status !== 'cancelado' && (
                  <div className="flex flex-col sm:flex-row gap-2 sm:flex-shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={loadingTicketId === reg.id}
                      leftIcon={<Ticket className="w-4 h-4" />}
                      onClick={() => handleOpenTicket(reg)}
                    >
                      Ver ticket
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<XCircle className="w-4 h-4 text-[#A62B26]" />}
                      onClick={() => setRegToCancel(reg)}
                    >
                      Cancelar
                    </Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <TicketModal
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        ticket={selectedTicket}
      />

      <ConfirmModal
        isOpen={Boolean(regToCancel)}
        onClose={() => setRegToCancel(null)}
        onConfirm={handleConfirmCancel}
        title="Cancelar inscrição"
        message={`Deseja cancelar sua inscrição em "${regToCancel?.eventTitle || ''}"? Sua vaga será liberada para outro participante.`}
        confirmLabel="Confirmar cancelamento"
        variant="danger"
        isLoading={isCancelling}
      />
    </DashboardLayout>
  );
};

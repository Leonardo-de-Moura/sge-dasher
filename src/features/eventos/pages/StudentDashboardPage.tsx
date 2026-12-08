import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Calendar, CheckCircle2, ClipboardList, ExternalLink, QrCode } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { useAuth } from '../../auth/context/AuthContext';
import { useMyCertificates } from '../../certificados/hooks/useMyCertificates';
import { useMyRegistrations } from '../../inscricoes/hooks/useMyRegistrations';
import { registrationsService } from '../../inscricoes/services/registrationsService';
import type { StudentParticipation } from '../../inscricoes/types/registration.types';
import { EventCard } from '../components/EventCard';
import { useEvents } from '../hooks/useEvents';
import type { EventItem } from '../types/event.types';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const { events, isLoading: loadingEvents, error: eventsError, reload: reloadEvents } = useEvents();
  const {
    registrations,
    isLoading: loadingRegs,
    reload: reloadRegs,
  } = useMyRegistrations();
  const { certificates, isLoading: loadingCerts } = useMyCertificates();
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [participations, setParticipations] = useState<StudentParticipation[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotal, setHistoryTotal] = useState(0);

  useEffect(() => {
    let active = true;
    registrationsService.getMyParticipations(1, 20)
      .then((result) => { if (active) { setParticipations(result.items); setHistoryTotal(result.total); } })
      .catch(() => { if (active) setParticipations([]); })
      .finally(() => { if (active) setLoadingHistory(false); });
    return () => { active = false; };
  }, []);

  const loadMoreParticipations = async () => {
    const nextPage = historyPage + 1;
    try {
      setLoadingHistory(true);
      const result = await registrationsService.getMyParticipations(nextPage, 20);
      setParticipations((current) => [...current, ...result.items]);
      setHistoryPage(nextPage);
      setHistoryTotal(result.total);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível carregar mais eventos do histórico.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const registeredEventIds = useMemo(
    () =>
      new Set(
        registrations
          .filter((r) => r.status !== 'cancelado')
          .map((r) => r.eventId)
      ),
    [registrations]
  );

  const activeRegistrations = useMemo(
    () => registrations.filter((r) => r.status !== 'cancelado'),
    [registrations]
  );

  const upcomingEvents = useMemo(
    () => events.filter((e) => e.status === 'Aberto').slice(0, 4),
    [events]
  );

  const handleRegister = async (event: EventItem) => {
    try {
      setSubmittingId(event.id);
      await registrationsService.register(event.id);
      toast.success(`Inscrição confirmada em "${event.title}".`);
      await Promise.all([reloadEvents(), reloadRegs()]);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível confirmar sua inscrição.');
    } finally {
      setSubmittingId(null);
    }
  };

  const isLoading = loadingEvents || loadingRegs || loadingCerts;

  return (
    <DashboardLayout
      title={`Olá, ${user?.name?.split(' ')[0] || 'Discente'}!`}
      subtitle="Acompanhe eventos abertos, suas inscrições e certificados acadêmicos"
    >
      <div className="space-y-6">
        <section aria-label="Resumo do discente" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C9EEB4] text-[#004D26] flex items-center justify-center flex-shrink-0">
              <Calendar className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-500">Eventos abertos</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {events.filter((e) => e.status === 'Aberto').length}
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#006A38] flex items-center justify-center flex-shrink-0">
              <ClipboardList className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-500">Minhas inscrições</p>
              <p className="text-2xl font-extrabold text-gray-900">{activeRegistrations.length}</p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-gray-500">Certificados emitidos</p>
              <p className="text-2xl font-extrabold text-gray-900">{certificates.length}</p>
            </div>
          </Card>
        </section>

        <section
          aria-label="Ações rápidas"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <Link
            to="/aluno/eventos"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <Calendar className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">Explorar eventos</p>
              <p className="text-xs text-gray-500">Filtrar por categoria e modalidade</p>
            </div>
          </Link>

          <Link
            to="/aluno/inscricoes"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <CheckCircle2 className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">Meus tickets</p>
              <p className="text-xs text-gray-500">Visualizar comprovantes de inscrição</p>
            </div>
          </Link>

          <Link
            to="/aluno/check-in"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <QrCode className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">Check-in por QR Code</p>
              <p className="text-xs text-gray-500">Registrar presença em atividades</p>
            </div>
          </Link>
        </section>

        <section aria-label="Próximos eventos" className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Próximos eventos no campus
              </h2>
              <p className="text-xs text-gray-500">
                Inscreva-se com um clique nos eventos disponíveis
              </p>
            </div>
            <Link
              to="/aluno/eventos"
              className="min-h-[44px] inline-flex items-center px-3 text-xs sm:text-sm font-bold text-[#006A38] hover:underline"
            >
              Ver todos
            </Link>
          </div>

          {isLoading ? (
            <CardSkeleton count={3} />
          ) : eventsError ? (
            <EmptyState
              title="Não foi possível carregar os eventos"
              description={eventsError}
              actionLabel="Tentar novamente"
              onAction={() => void reloadEvents()}
            />
          ) : upcomingEvents.length === 0 ? (
            <EmptyState
              title="Nenhum evento aberto no momento"
              description="Novos eventos acadêmicos aparecerão aqui assim que forem publicados pelos docentes."
            />
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  isRegistered={registeredEventIds.has(ev.id)}
                  isActionLoading={submittingId === ev.id}
                  onActionClick={handleRegister}
                />
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="participated-events-title" className="space-y-4">
          <div>
            <h2 id="participated-events-title" className="text-base sm:text-lg font-bold text-gray-900">Eventos que participei</h2>
            <p className="text-xs text-gray-500">Histórico de participações após análise da presença pelo professor.</p>
          </div>
          {loadingHistory ? <CardSkeleton count={2} /> : participations.length === 0 ? (
            <EmptyState title="Seu histórico aparecerá aqui" description="Eventos encerrados com check-in registrado serão exibidos após a validação docente." />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              {participations.map((item) => (
                <Card key={item.eventId} padding="sm" className="space-y-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-gray-900">{item.title}</h3>
                      <p className="text-xs text-gray-500">{new Date(item.startDate).toLocaleString('pt-BR')} · {item.location} · {item.modality}</p>
                      <p className="text-xs text-gray-500">Responsável: {item.organizerName}</p>
                    </div>
                    <span className="h-fit rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">{item.attendanceStatus === 'presente_aprovada' ? 'Presença aprovada' : 'Aguardando validação do professor'}</span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-3">{item.description}</p>
                  {item.certificateStatus === 'disponivel' ? (
                    <Link to="/aluno/certificados" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#006A38] hover:underline">
                      <ExternalLink className="h-4 w-4" aria-hidden="true" /> Visualizar certificado
                    </Link>
                  ) : (
                    <p className="text-sm text-gray-500">{item.certificateStatus === 'aguardando_validacao' ? 'Certificado disponível após aprovação docente.' : item.certificateStatus === 'revogado' ? 'Certificado revogado. Entre em contato com a organização do evento para mais informações.' : 'Certificado ainda não emitido pelo responsável.'}</p>
                  )}
                </Card>
              ))}
            </div>
          )}
          {!loadingHistory && participations.length < historyTotal && (
            <button type="button" onClick={() => void loadMoreParticipations()} className="min-h-11 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-[#006A38] hover:bg-gray-50">
              Carregar mais eventos
            </button>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, BarChart3, Calendar, CheckSquare, PlusCircle, QrCode, Users } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useAuth } from '../../auth/context/AuthContext';
import { EventCard } from '../components/EventCard';
import { useTeacherDashboardData } from '../hooks/useEvents';

export const TeacherDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { events, stats, isLoading, error, reload } = useTeacherDashboardData();

  return (
    <DashboardLayout
      title={`Painel Docente — ${user?.name?.split(' ')[0] || 'Professor'}`}
      subtitle="Gerencie seus eventos, registre frequências e emita certificados"
    >
      <div className="space-y-6">
        <section aria-label="Indicadores do docente" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#C9EEB4] text-[#004D26] flex items-center justify-center flex-shrink-0">
              <Calendar className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Eventos ativos</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {stats?.activeEventsCount ?? events.filter((e) => e.status === 'Aberto').length}
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#006A38] flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Vagas ocupadas</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {stats?.occupiedSlots ?? events.filter((e) => e.status !== 'Cancelado').reduce((acc, e) => acc + e.enrolledSlots, 0)}
              </p>
              <p className="text-[11px] text-gray-500">Eventos não cancelados</p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center flex-shrink-0">
              <CheckSquare className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Frequência média</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {stats?.confirmedAttendancePercentage ?? 0}%
              </p>
            </div>
          </Card>

          <Card padding="sm" className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Certificados emitidos</p>
              <p className="text-2xl font-extrabold text-gray-900">
                {stats?.issuedCertificatesCount ?? 0}
              </p>
            </div>
          </Card>
        </section>

        <section aria-label="Ações rápidas do docente" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Link
            to="/professor/criar-evento"
            className="min-h-[56px] bg-[#006A38] text-white rounded-2xl p-4 flex items-center gap-3 hover:bg-[#004D26] transition-colors text-left shadow-xs"
          >
            <PlusCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold">Criar evento</p>
              <p className="text-[11px] text-emerald-100">Publicar nova atividade</p>
            </div>
          </Link>

          <Link
            to="/professor/desempenho"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <BarChart3 className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">Meu desempenho</p>
              <p className="text-[11px] text-gray-500">Indicadores dos meus eventos</p>
            </div>
          </Link>

          <Link
            to="/professor/presencas"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <CheckSquare className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">Lista de presença</p>
              <p className="text-[11px] text-gray-500">Confirmar frequência</p>
            </div>
          </Link>

          <Link
            to="/professor/qrcode"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <QrCode className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">QR Code check-in</p>
              <p className="text-[11px] text-gray-500">Projetar no auditório</p>
            </div>
          </Link>

          <Link
            to="/professor/certificados"
            className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
          >
            <Award className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-gray-900">Emitir certificados</p>
              <p className="text-[11px] text-gray-500">Gerar códigos de validação</p>
            </div>
          </Link>
        </section>

        <section aria-label="Eventos sob gestão" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">Eventos publicados</h2>
              <p className="text-xs text-gray-500">Acompanhe vagas e gerencie a programação</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/professor/gerenciar')}>
              Gerenciar todos
            </Button>
          </div>

          {isLoading ? (
            <CardSkeleton count={3} />
          ) : error ? (
            <EmptyState
              title="Erro ao carregar eventos"
              description={error}
              actionLabel="Tentar novamente"
              onAction={() => void reload()}
            />
          ) : events.length === 0 ? (
            <EmptyState
              title="Nenhum evento cadastrado"
              description="Crie o primeiro evento acadêmico para abrir inscrições."
              actionLabel="Criar evento"
              onAction={() => navigate('/professor/criar-evento')}
            />
          ) : (
            <div className="space-y-3">
              {events.slice(0, 5).map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  actionLabel="Editar evento"
                  onActionClick={() => navigate(`/professor/editar-evento/${ev.id}`)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

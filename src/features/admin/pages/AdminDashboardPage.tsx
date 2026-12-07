import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  GraduationCap,
  ScrollText,
  Users,
} from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { AdminStatCard } from '../components/AdminStatCard';
import { RoleDistributionChart } from '../components/RoleDistributionChart';
import { useAdminDashboard } from '../hooks/useAdminDashboard';

export const AdminDashboardPage: React.FC = () => {
  const { metrics, recentAudit, capacityDiscrepancies, isLoading, error, reload } = useAdminDashboard();

  return (
    <DashboardLayout
      title="Painel Administrativo"
      subtitle="Visão global da plataforma SGE-IFCE: usuários, eventos, certificados e auditoria"
    >
      <div className="space-y-6">
        {isLoading ? (
          <CardSkeleton count={4} />
        ) : error || !metrics ? (
          <EmptyState
            title="Não foi possível carregar o painel"
            description={error || 'Tente atualizar os indicadores administrativos.'}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <>
            <section
              aria-label="Métricas globais do sistema"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
            >
              <AdminStatCard
                label="Usuários cadastrados"
                value={metrics.totalUsers}
                helper={`${metrics.activeUsers} ativos`}
                icon={<Users className="w-6 h-6" />}
              />
              <AdminStatCard
                label="Eventos ativos"
                value={metrics.activeEvents}
                helper={`de ${metrics.totalEvents} no total`}
                accentClass="bg-[#C9EEB4] text-[#004D26]"
                icon={<Calendar className="w-6 h-6" />}
              />
              <AdminStatCard
                label="Inscrições ativas"
                value={metrics.totalRegistrations}
                helper={`${metrics.confirmedParticipants} confirmadas · ${metrics.pendingRegistrations} pendentes (inclui eventos cancelados)`}
                accentClass="bg-emerald-50 text-[#006A38]"
                icon={<CheckCircle2 className="w-6 h-6" />}
              />
              <AdminStatCard
                label="Vagas ocupadas"
                value={metrics.occupiedSlots}
                helper="Eventos não cancelados"
                accentClass="bg-blue-50 text-blue-700"
                icon={<Users className="w-6 h-6" />}
              />
              <AdminStatCard
                label="Certificados válidos"
                value={metrics.issuedCertificates}
                helper={`${metrics.revokedCertificates} revogado(s)`}
                accentClass="bg-amber-50 text-amber-700"
                icon={<Award className="w-6 h-6" />}
              />
            </section>

            <Card className="space-y-3" aria-label="Auditoria de vagas">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-gray-900">Auditoria de vagas</h2>
                  <p className="text-xs text-gray-500">Comparação somente leitura entre o contador e as inscrições confirmadas.</p>
                </div>
                <Badge variant={capacityDiscrepancies.length === 0 ? 'success' : 'warning'}>
                  {capacityDiscrepancies.length} divergência(s)
                </Badge>
              </div>
              {capacityDiscrepancies.length === 0 ? (
                <p className="text-sm text-gray-600">Nenhuma divergência encontrada.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead><tr className="border-b border-gray-200 text-gray-500"><th className="py-2 pr-3">Evento</th><th className="py-2 pr-3">Situação</th><th className="py-2 pr-3">Contador</th><th className="py-2 pr-3">Calculado</th><th className="py-2">Diferença</th></tr></thead>
                    <tbody>{capacityDiscrepancies.map((item) => <tr key={item.eventId} className="border-b border-gray-100"><td className="py-2 pr-3 font-semibold">{item.eventTitle}</td><td className="py-2 pr-3">{item.eventStatus}</td><td className="py-2 pr-3">{item.storedOccupiedSlots} / {item.totalSlots}</td><td className="py-2 pr-3">{item.calculatedOccupiedSlots}</td><td className="py-2">{item.difference > 0 ? '+' : ''}{item.difference}</td></tr>)}</tbody>
                  </table>
                </div>
              )}
            </Card>

            <section
              aria-label="Acesso rápido e supervisão de portais"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <Link
                to="/admin/usuarios"
                className="min-h-[56px] bg-[#1E3A5F] text-white rounded-2xl p-4 flex items-center gap-3 hover:bg-[#152A45] transition-colors text-left"
              >
                <Users className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">Gerenciar usuários</p>
                  <p className="text-[11px] text-blue-100">Papéis, bloqueio e e-mails</p>
                </div>
              </Link>

              <Link
                to="/admin/eventos"
                className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#1E3A5F] transition-colors text-left"
              >
                <Calendar className="w-5 h-5 text-[#1E3A5F] flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-gray-900">Moderar eventos</p>
                  <p className="text-[11px] text-gray-500">Todos os docentes do campus</p>
                </div>
              </Link>

              <Link
                to="/admin/desempenho"
                className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#1E3A5F] transition-colors text-left"
              >
                <BarChart3 className="w-5 h-5 text-[#1E3A5F] flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-gray-900">Desempenho institucional</p>
                  <p className="text-[11px] text-gray-500">Indicadores e filtros globais</p>
                </div>
              </Link>

              <Link
                to="/professor/inicio"
                className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
              >
                <BookOpen className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-gray-900">Supervisionar Docente</p>
                  <p className="text-[11px] text-gray-500">Entrar na visão de professor</p>
                </div>
              </Link>

              <Link
                to="/aluno/inicio"
                className="min-h-[56px] bg-white rounded-2xl border border-gray-200 p-4 flex items-center gap-3 hover:border-[#006A38] transition-colors text-left"
              >
                <GraduationCap className="w-5 h-5 text-[#006A38] flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-gray-900">Supervisionar Discente</p>
                  <p className="text-[11px] text-gray-500">Entrar na visão de aluno</p>
                </div>
              </Link>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <RoleDistributionChart metrics={metrics} />
              </div>

              <Card className="lg:col-span-7 space-y-4 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ScrollText className="w-5 h-5 text-[#1E3A5F]" aria-hidden="true" />
                    <h2 className="text-base font-bold text-gray-900">
                      Atividade administrativa recente
                    </h2>
                  </div>
                  <Link
                    to="/admin/auditoria"
                    className="min-h-[44px] inline-flex items-center text-xs font-bold text-[#1E3A5F] hover:underline"
                  >
                    Ver registro completo
                  </Link>
                </div>

                {recentAudit.length === 0 ? (
                  <p className="text-xs sm:text-sm text-gray-500 py-4">
                    Nenhuma ação administrativa registrada ainda nesta sessão.
                  </p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {recentAudit.map((entry) => (
                      <li
                        key={entry.id}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="admin">{entry.action}</Badge>
                            <span className="font-bold text-gray-900 truncate">
                              {entry.targetLabel}
                            </span>
                          </div>
                          <p className="text-gray-500 mt-0.5">Por {entry.actorName}</p>
                        </div>
                        <span className="text-[11px] text-gray-400 flex-shrink-0">
                          {formatDateTimePtBr(entry.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

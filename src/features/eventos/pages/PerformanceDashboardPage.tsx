import React, { useMemo, useState } from 'react';
import { BarChart3, CalendarDays, CheckSquare, Download, TrendingUp, Users } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { Select } from '../../../shared/ui/Select';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/ui/Toast';
import { eventsService } from '../services/eventsService';
import { usePerformanceDashboard } from '../hooks/useEvents';
import type { PerformanceDashboardFilter } from '../types/event.types';

const statusOptions = [
  { value: 'Todos', label: 'Todas as situações' },
  { value: 'Aberto', label: 'Aberto' },
  { value: 'Esgotado', label: 'Esgotado' },
  { value: 'Encerrado', label: 'Encerrado' },
  { value: 'Cancelado', label: 'Cancelado' },
];

export const PerformanceDashboardPage: React.FC = () => {
  const { role } = useAuth();
  const toast = useToast();
  const isAdmin = role === 'Administrador';
  const { dashboard, filter, setFilter, isLoading, error, reload } = usePerformanceDashboard();
  const [draft, setDraft] = useState<PerformanceDashboardFilter>(filter);
  const [exportingFormat, setExportingFormat] = useState<'xlsx' | 'csv' | null>(null);

  const categoryOptions = useMemo(() => {
    const options = [{ value: 'Todos', label: 'Todas as categorias' }];
    for (const item of dashboard?.categories ?? []) {
      options.push({ value: item.name, label: item.name });
    }
    return options;
  }, [dashboard]);

  const applyFilters = () => {
    setFilter(draft);
    void reload(draft);
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      setExportingFormat(format);
      await eventsService.exportPerformanceDashboard(draft, format);
      toast.success(format === 'xlsx' ? 'Planilha Excel iniciada.' : 'Relatório CSV iniciado.');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível gerar o relatório.');
    } finally {
      setExportingFormat(null);
    }
  };

  const clearFilters = () => {
    const empty: PerformanceDashboardFilter = {};
    setDraft(empty);
    setFilter(empty);
    void reload(empty);
  };

  const maxTrend = Math.max(...(dashboard?.registrationTrend.map((item) => item.registrations) ?? [0]), 1);
  const operationalEvents = dashboard?.events.filter((item) => item.status !== 'Cancelado') ?? [];
  const maxEvent = Math.max(...operationalEvents.map((item) => item.registrations), 1);

  return (
    <DashboardLayout
      title={isAdmin ? 'Desempenho Institucional' : 'Meu Desempenho'}
      subtitle={isAdmin ? 'Indicadores consolidados de todos os eventos' : 'Indicadores exclusivos dos eventos sob sua responsabilidade'}
    >
      <div className="space-y-6">
        <Card padding="sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <Input
              label="Data inicial"
              type="date"
              value={draft.startDateFrom ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, startDateFrom: event.target.value || undefined }))}
            />
            <Input
              label="Data final"
              type="date"
              value={draft.startDateTo ?? ''}
              onChange={(event) => setDraft((current) => ({ ...current, startDateTo: event.target.value || undefined }))}
            />
            <Select
              label="Categoria"
              value={draft.category ?? 'Todos'}
              options={categoryOptions}
              onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
            />
            <Select
              label="Situação"
              value={draft.status ?? 'Todos'}
              options={statusOptions}
              onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
            />
            <Select
              label="Evento"
              value={draft.eventId ?? 'Todos'}
              options={[
                { value: 'Todos', label: 'Todos os eventos' },
                ...(dashboard?.events.map((item) => ({ value: item.id, label: item.title })) ?? []),
              ]}
              onChange={(event) => setDraft((current) => ({
                ...current,
                eventId: event.target.value === 'Todos' ? undefined : event.target.value,
              }))}
            />
            {isAdmin ? (
              <Select
                label="Professor"
                value={draft.organizerId ?? 'Todos'}
                options={[
                  { value: 'Todos', label: 'Todos os professores' },
                  ...(dashboard?.professors.map((item) => ({ value: item.id, label: item.name })) ?? []),
                ]}
                onChange={(event) => setDraft((current) => ({
                  ...current,
                  organizerId: event.target.value === 'Todos' ? undefined : event.target.value,
                }))}
              />
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <Button variant="outline" size="md" onClick={clearFilters}>Limpar filtros</Button>
            <Button
              variant="outline"
              size="md"
              leftIcon={<Download className="w-4 h-4" />}
              isLoading={exportingFormat === 'xlsx'}
              onClick={() => void handleExport('xlsx')}
            >
              Exportar Excel
            </Button>
            <Button
              variant="outline"
              size="md"
              isLoading={exportingFormat === 'csv'}
              onClick={() => void handleExport('csv')}
            >
              Exportar CSV
            </Button>
            <Button variant="primary" size="md" onClick={applyFilters}>Aplicar filtros</Button>
          </div>
        </Card>

        {isLoading ? (
          <CardSkeleton count={4} />
        ) : error ? (
          <EmptyState
            title="Não foi possível carregar o desempenho"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload(draft)}
          />
        ) : !dashboard ? (
          <EmptyState title="Indicadores indisponíveis" description="Atualize a página para carregar os dados." />
        ) : dashboard.totalEvents === 0 ? (
          <EmptyState
            title={isAdmin ? 'Nenhum evento encontrado' : 'Nenhum evento sob sua responsabilidade'}
            description={isAdmin ? 'Altere os filtros para consultar outros eventos.' : 'Quando você criar ou gerenciar eventos, os indicadores aparecerão aqui.'}
          />
        ) : (
          <>
            <section aria-label="Indicadores principais" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card padding="sm" className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-primary-light text-primary-dark flex items-center justify-center"><CalendarDays className="w-5 h-5" /></div>
                <div><p className="text-xs text-gray-500">Eventos no período</p><p className="text-2xl font-extrabold">{dashboard.totalEvents}</p><p className="text-[11px] text-gray-500">{dashboard.upcomingEvents} futuros</p></div>
              </Card>
              <Card padding="sm" className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-primary flex items-center justify-center"><Users className="w-5 h-5" /></div>
                <div><p className="text-xs text-gray-500">Inscrições ativas</p><p className="text-2xl font-extrabold">{dashboard.totalRegistrations}</p><p className="text-[11px] text-gray-500">{dashboard.confirmedParticipants} confirmadas · {dashboard.pendingRegistrations} pendentes</p></div>
              </Card>
              <Card padding="sm" className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center"><CheckSquare className="w-5 h-5" /></div>
                <div><p className="text-xs text-gray-500">Taxa de comparecimento</p><p className="text-2xl font-extrabold">{dashboard.attendanceRate}%</p><p className="text-[11px] text-gray-500">{dashboard.attendanceCount} presenças</p></div>
              </Card>
              <Card padding="sm" className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center"><TrendingUp className="w-5 h-5" /></div>
                <div><p className="text-xs text-gray-500">Taxa de ocupação</p><p className="text-2xl font-extrabold">{dashboard.occupancyRate}%</p><p className="text-[11px] text-gray-500">vagas confirmadas</p></div>
              </Card>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="space-y-4">
                <div className="flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" /><h2 className="text-base font-bold">Inscrições ativas por evento</h2></div>
                <div className="space-y-3">
                  {operationalEvents.map((item) => (
                    <div key={item.id}>
                      <div className="flex justify-between gap-3 text-xs mb-1"><span className="font-semibold truncate">{item.title}</span><span className="text-gray-500">{item.registrations}</span></div>
                      <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden"><div className="h-full rounded-full bg-[#65a34e]" style={{ width: `${Math.max(3, item.registrations * 100 / maxEvent)}%` }} /></div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="space-y-4">
                <div className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-primary" /><h2 className="text-base font-bold">Evolução das inscrições</h2></div>
                {dashboard.registrationTrend.length === 0 ? <p className="text-sm text-gray-500">Nenhuma inscrição no período.</p> : (
                  <div className="flex items-end gap-2 h-44">
                    {dashboard.registrationTrend.map((item) => (
                      <div key={item.period} className="flex-1 min-w-0 flex flex-col items-center justify-end h-full">
                        <span className="text-[10px] font-bold mb-1">{item.registrations}</span>
                        <div className="w-full max-w-10 rounded-t-md bg-[#65a34e]" style={{ height: `${Math.max(5, item.registrations * 100 / maxTrend)}%` }} />
                        <span className="text-[9px] text-gray-500 mt-1 truncate max-w-full">{item.period.slice(5)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <Card className="space-y-4">
              <h2 className="text-base font-bold">Desempenho por evento</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-gray-200 text-gray-500"><th className="py-3 pr-4">Evento</th><th className="py-3 pr-4">Situação</th><th className="py-3 pr-4">Inscrições ativas</th><th className="py-3 pr-4">Confirmados</th><th className="py-3 pr-4">Pendentes</th><th className="py-3 pr-4">Presenças</th><th className="py-3 pr-4">Comparecimento</th><th className="py-3">Ocupação</th></tr></thead>
                  <tbody>{dashboard.events.map((item) => <tr key={item.id} className="border-b border-gray-100"><td className="py-3 pr-4 font-semibold">{item.title}</td><td className="py-3 pr-4">{item.status}</td><td className="py-3 pr-4">{item.registrations}</td><td className="py-3 pr-4">{item.confirmedParticipants}</td><td className="py-3 pr-4">{item.pendingRegistrations}</td><td className="py-3 pr-4">{item.attendanceCount}</td><td className="py-3 pr-4">{item.attendanceRate}%</td><td className="py-3">{item.status === 'Cancelado' ? 'Histórica' : `${item.occupancyRate}%`}</td></tr>)}</tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { Select } from '../../../shared/ui/Select';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { useMyRegistrations } from '../../inscricoes/hooks/useMyRegistrations';
import { registrationsService } from '../../inscricoes/services/registrationsService';
import { EventDetailPanel } from '../components/EventDetailPanel';
import { useEvents } from '../hooks/useEvents';
import type { EventItem } from '../types/event.types';

const CATEGORY_OPTIONS = [
  { value: 'Todos', label: 'Todas as categorias' },
  { value: 'Congresso', label: 'Congresso' },
  { value: 'Minicurso', label: 'Minicurso' },
  { value: 'Palestra', label: 'Palestra' },
  { value: 'Workshop', label: 'Workshop' },
  { value: 'Extensão', label: 'Extensão' },
];

export const StudentEventsPage: React.FC = () => {
  const toast = useToast();
  const { events, isLoading, error, reload: reloadEvents } = useEvents();
  const { registrations, reload: reloadRegs } = useMyRegistrations();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todos');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const registeredIds = useMemo(
    () =>
      new Set(
        registrations
          .filter((r) => r.status !== 'cancelado')
          .map((r) => r.eventId)
      ),
    [registrations]
  );

  const filteredEvents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return events.filter((ev) => {
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'Todos' || ev.category === categoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [events, searchTerm, categoryFilter]);

  const activeEvent: EventItem | null = useMemo(() => {
    if (filteredEvents.length === 0) return null;
    return filteredEvents.find((e) => e.id === selectedId) || filteredEvents[0];
  }, [filteredEvents, selectedId]);

  const handleSelectEvent = (ev: EventItem) => {
    setSelectedId(ev.id);
    setMobilePanelOpen(true);
  };

  const handleRegister = async () => {
    if (!activeEvent) return;
    try {
      setIsSubmitting(true);
      await registrationsService.register(activeEvent.id);
      toast.success(`Inscrição confirmada em "${activeEvent.title}".`);
      await Promise.all([reloadEvents(), reloadRegs()]);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível realizar a inscrição.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Eventos do Campus"
      subtitle="Explore a programação acadêmica e confirme sua inscrição"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-8">
            <Input
              label="Buscar eventos"
              placeholder="Pesquisar por título, tema ou local..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="md:col-span-4">
            <Select
              label="Categoria"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={CATEGORY_OPTIONS}
            />
          </div>
        </div>

        {isLoading ? (
          <CardSkeleton count={4} />
        ) : error ? (
          <EmptyState
            title="Falha ao carregar programação"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reloadEvents()}
          />
        ) : filteredEvents.length === 0 ? (
          <EmptyState
            title="Nenhum evento encontrado"
            description="Ajuste os termos de busca ou selecione outra categoria."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3" role="list" aria-label="Lista de eventos">
              {filteredEvents.map((ev) => {
                const isSelected = activeEvent?.id === ev.id;
                const isReg = registeredIds.has(ev.id);
                const [day, month] = ev.dayMonth.split(' ');

                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => handleSelectEvent(ev)}
                    aria-pressed={isSelected}
                    className={`w-full min-h-[72px] rounded-2xl border p-4 text-left flex items-center gap-4 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#C9EEB4]/25 border-[#006A38] shadow-xs'
                        : 'bg-white border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="w-14 h-16 rounded-xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-base font-extrabold text-[#006A38] leading-none">
                        {day}
                      </span>
                      <span className="text-[10px] font-bold text-gray-500 uppercase mt-0.5">
                        {month}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <Badge variant="success">{ev.category}</Badge>
                        <Badge variant="neutral">{ev.modality}</Badge>
                        {isReg && <Badge variant="outline">Inscrito</Badge>}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 line-clamp-1">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {ev.startDate} · {ev.location}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeEvent && (
              <EventDetailPanel
                event={{
                  ...activeEvent,
                  meetingUrl: registrations.find((registration) => registration.eventId === activeEvent.id && registration.status === 'confirmado')?.meetingUrl,
                }}
                isRegistered={registeredIds.has(activeEvent.id)}
                isSubmitting={isSubmitting}
                mobileOpen={mobilePanelOpen}
                onCloseMobile={() => setMobilePanelOpen(false)}
                onRegister={handleRegister}
              />
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

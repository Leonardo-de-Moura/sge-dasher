import React from 'react';
import { Calendar, CalendarPlus, CheckCircle2, Clock, Download, ExternalLink, MapPin, User, X } from 'lucide-react';
import { Button } from '../../../shared/ui/Button';
import type { EventItem } from '../types/event.types';
import { downloadIcs, getGoogleCalendarUrl } from '../utils/calendar';

interface EventDetailPanelProps {
  event: EventItem;
  isRegistered: boolean;
  isSubmitting: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onRegister: () => void;
}

export const EventDetailPanel: React.FC<EventDetailPanelProps> = ({
  event,
  isRegistered,
  isSubmitting,
  mobileOpen,
  onCloseMobile,
  onRegister,
}) => {
  const googleCalendarUrl = getGoogleCalendarUrl(event, window.location.origin);

  return (
  <aside
    aria-label="Detalhes do evento selecionado"
    className={`lg:col-span-5 bg-white rounded-3xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-5 text-left ${
      mobileOpen
        ? 'fixed inset-x-3 bottom-20 top-16 z-50 overflow-y-auto lg:static lg:inset-auto lg:overflow-visible'
        : 'hidden lg:block'
    }`}
  >
    <div className="flex items-center justify-between lg:hidden pb-3 border-b border-gray-100">
      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
        Detalhes do Evento
      </span>
      <button
        type="button"
        onClick={onCloseMobile}
        aria-label="Fechar detalhes"
        className="min-w-[44px] min-h-[44px] -mr-2 rounded-xl text-gray-500 hover:bg-gray-100 flex items-center justify-center cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>
    </div>

    <div className="w-full min-h-[150px] rounded-2xl bg-gradient-to-tr from-[#006A38] to-[#0D4D26] text-white p-5 relative overflow-hidden flex flex-col justify-end">
      <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
        {event.modality}
      </div>
      <span className="text-[11px] font-bold text-[#C9EEB4] uppercase tracking-wider">
        {event.category}
      </span>
      <h3 className="text-lg font-extrabold text-white leading-tight mt-1">{event.title}</h3>
    </div>

    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{event.description}</p>

    <div className="grid grid-cols-2 gap-3 text-xs">
      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
        <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Data</span>
        <span className="font-semibold text-gray-800 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#006A38]" aria-hidden="true" />
          {event.startDate} {event.endDate && event.endDate !== event.startDate ? `a ${event.endDate}` : ''}
        </span>
      </div>
      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
        <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
          Carga Horária
        </span>
        <span className="font-semibold text-gray-800 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-[#006A38]" aria-hidden="true" />
          {event.workload}
        </span>
      </div>
    </div>

    <div className="text-xs text-gray-700 flex items-start gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-100">
      <MapPin className="w-4 h-4 text-[#006A38] flex-shrink-0 mt-0.5" aria-hidden="true" />
      <span>{event.location}</span>
    </div>

    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-gray-900">Atividades programadas</h4>
        <span className="text-xs text-gray-500 font-medium">
          {event.activities?.length || 0} atividades
        </span>
      </div>

      <div className="space-y-2.5">
        {event.activities && event.activities.length > 0 ? (
          event.activities.map((act) => (
            <div key={act.id} className="p-3 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-gray-900">{act.title}</span>
                <span className="text-[10px] text-gray-500 font-semibold bg-white px-2 py-0.5 rounded-md border border-gray-200 flex-shrink-0">
                  {act.time}
                </span>
              </div>
              {act.type && <p className="text-[10px] font-bold uppercase text-[#006A38]">{act.type}</p>}
              {act.description && <p className="text-[11px] text-gray-600 leading-relaxed">{act.description}</p>}
              {(act.startDate || act.endDate) && (
                <p className="text-[11px] text-gray-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-gray-400" aria-hidden="true" />
                  {act.startDate ? new Date(act.startDate).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                  {act.endDate ? ` até ${new Date(act.endDate).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}
                </p>
              )}
              {act.speaker && (
                <p className="text-[11px] text-gray-500 flex items-center gap-1">
                  <User className="w-3 h-3 text-gray-400" aria-hidden="true" />
                  {act.speaker}
                </p>
              )}
              {act.location && (
                <p className="text-[11px] text-gray-500 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-gray-400" aria-hidden="true" />
                  {act.location}
                </p>
              )}
              {act.availableSlots !== undefined && (
                <p className="text-[11px] text-gray-500">{act.availableSlots} vagas nesta atividade</p>
              )}
            </div>
          ))
        ) : (
          <p className="text-xs text-gray-500 py-2">
            Nenhuma atividade específica listada para este evento.
          </p>
        )}
      </div>
    </div>

    {event.status !== 'Cancelado' && (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" aria-label="Opções de calendário">
        {googleCalendarUrl && (
          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-[#006A38] flex items-center justify-center gap-2 hover:bg-gray-50"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            Google Calendar
          </a>
        )}
        <button
          type="button"
          onClick={() => downloadIcs(event, false)}
          className="min-h-[44px] rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-[#006A38] flex items-center justify-center gap-2 hover:bg-gray-50 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          Baixar .ics
        </button>
        {event.activities && event.activities.length > 0 && (
          <button
            type="button"
            onClick={() => downloadIcs(event, true)}
            className="sm:col-span-2 min-h-[44px] rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-[#006A38] flex items-center justify-center gap-2 hover:bg-gray-50 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Baixar programação completa .ics
          </button>
        )}
      </div>
    )}

    <div className="pt-2">
      {isRegistered ? (
        <div className="space-y-2">
          <div className="p-3.5 rounded-2xl bg-[#C9EEB4] text-[#004D26] text-center text-xs font-bold flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Você já está inscrito neste evento</span>
          </div>
          {event.meetingUrl && (
            <a href={event.meetingUrl} target="_blank" rel="noopener noreferrer" className="min-h-11 rounded-xl bg-[#006A38] px-4 py-2 text-sm font-bold text-white flex items-center justify-center gap-2 hover:bg-[#004D26]">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Acessar reunião
            </a>
          )}
        </div>
      ) : (
        <Button
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          disabled={event.status !== 'Aberto'}
          onClick={onRegister}
        >
          {event.status === 'Aberto' ? 'Confirmar inscrição' : `Inscrições: ${event.status}`}
        </Button>
      )}
    </div>
  </aside>
  );
};

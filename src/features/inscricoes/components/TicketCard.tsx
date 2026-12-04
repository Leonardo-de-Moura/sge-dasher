import React from 'react';
import { CalendarDays, CheckCircle2, Clock, MapPin } from 'lucide-react';

export interface TicketData {
  id: string;
  organizer?: string;
  year?: string;
  eventTitle: string;
  eventDescription?: string;
  date: string;
  time?: string;
  location?: string;
  statusLabel?: string;
  ticketNumber?: string;
  participantName?: string;
  participantMatricula?: string;
}

interface TicketCardProps {
  ticket: TicketData;
  notchColor?: string;
  className?: string;
}

export const TicketCard: React.FC<TicketCardProps> = ({
  ticket,
  notchColor = '#ffffff',
  className = '',
}) => {
  const {
    organizer = 'SGE-IFCE',
    year = new Date().getFullYear().toString(),
    eventTitle,
    eventDescription,
    date,
    time,
    location,
    statusLabel = 'Inscrição confirmada',
    ticketNumber,
  } = ticket;

  return (
    <div
      className={`relative flex flex-col sm:flex-row w-full rounded-[24px] overflow-hidden shadow-xl ${className}`}
    >
      <div className="relative flex-1 min-w-0 bg-gradient-to-br from-gray-50 to-gray-100 p-5 sm:p-7 text-left">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="w-5 h-5 text-gray-500 flex-shrink-0" aria-hidden="true" />
          <span className="text-sm font-extrabold text-gray-900 tracking-tight">{organizer}</span>
        </div>

        <div className="flex items-center gap-2 mb-2.5 flex-wrap">
          <span className="text-sm sm:text-base font-bold text-gray-800 uppercase tracking-tight">
            Ticket de evento
          </span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C9EEB4] text-[#004D26]">
            {year}
          </span>
        </div>

        <h3 className="text-lg sm:text-2xl font-extrabold text-gray-900 leading-snug mb-2">
          {eventTitle}
        </h3>

        {eventDescription && (
          <p className="text-xs sm:text-sm text-gray-600 mb-4 max-w-md leading-relaxed">
            {eventDescription}
          </p>
        )}

        <div className="flex flex-wrap gap-x-5 gap-y-2.5 mt-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-gray-500 flex-shrink-0" aria-hidden="true" />
            <div className="text-xs">
              <p className="font-bold text-gray-800">Data:</p>
              <p className="text-gray-600">{date}</p>
            </div>
          </div>
          {time && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500 flex-shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold text-gray-800">Horário:</p>
                <p className="text-gray-600">{time}</p>
              </div>
            </div>
          )}
          {location && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-500 flex-shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold text-gray-800">Local:</p>
                <p className="text-gray-600">{location}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Perforation divider responsive: horizontal on mobile, vertical on sm+ */}
      <div className="relative h-0 sm:h-auto sm:w-0 flex-shrink-0" aria-hidden="true">
        <div
          className="hidden sm:block absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full z-10"
          style={{ backgroundColor: notchColor }}
        />
        <div
          className="hidden sm:block absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full z-10"
          style={{ backgroundColor: notchColor }}
        />
        <div className="w-full sm:w-0 sm:h-full border-t-2 sm:border-t-0 sm:border-l-2 border-dashed border-gray-300 sm:border-white/40" />
      </div>

      <div className="relative bg-[#006A38] text-white px-5 sm:px-6 py-5 sm:py-7 flex items-center justify-between gap-3 w-full sm:w-[230px] flex-shrink-0 text-left">
        <div className="space-y-3 sm:space-y-4 min-w-0">
          <p className="text-[11px] font-bold text-emerald-100/80 uppercase tracking-wide truncate">
            {organizer} | {year}
          </p>

          <div className="flex items-start gap-1.5">
            <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#C9EEB4] flex-shrink-0" aria-hidden="true" />
            <p className="text-xs sm:text-sm font-bold leading-snug">
              {statusLabel.toUpperCase()}
            </p>
          </div>

          {ticketNumber && (
            <div>
              <p className="text-[10px] font-bold text-emerald-100/80 uppercase">Código:</p>
              <p className="text-xs font-mono font-bold">{ticketNumber}</p>
            </div>
          )}

          <div>
            <p className="text-[10px] font-bold text-emerald-100/80 uppercase">Data:</p>
            <p className="text-xs sm:text-sm font-bold leading-snug">
              {date}
              {time ? ` · ${time}` : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

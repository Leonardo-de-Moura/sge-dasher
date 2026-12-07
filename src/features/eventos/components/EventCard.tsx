import React from 'react';
import { Check, Clock, MapPin, Users } from 'lucide-react';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import type { EventItem } from '../types/event.types';

interface EventCardProps {
  event: EventItem;
  onActionClick?: (event: EventItem) => void;
  actionLabel?: string;
  isRegistered?: boolean;
  isActionLoading?: boolean;
  compact?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onActionClick,
  actionLabel,
  isRegistered = false,
  isActionLoading = false,
  compact = false,
}) => {
  const [day, month] = event.dayMonth.split(' ');
  const isSoldOut = event.status === 'Esgotado' || event.status === 'Encerrado' || event.status === 'Cancelado';

  return (
    <article className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 hover:border-gray-300 hover:shadow-sm transition-all duration-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between text-left">
      <div className="flex items-start gap-3.5 sm:gap-4 w-full sm:w-auto min-w-0">
        <div className="flex-shrink-0 flex flex-col items-center justify-center w-14 h-16 rounded-xl bg-gray-50 border border-gray-100 text-center p-1">
          <span className="text-base sm:text-lg font-extrabold text-[#006A38] leading-none">
            {day}
          </span>
          <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase mt-0.5">
            {month}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <Badge variant="success">{event.category}</Badge>
            <Badge variant="neutral">{event.modality}</Badge>
          </div>

          <h4 className="text-sm sm:text-base font-bold text-gray-900 leading-snug line-clamp-1 mb-1">
            {event.title}
          </h4>

          {!compact && (
            <p className="text-xs text-gray-600 line-clamp-1 mb-2">{event.description}</p>
          )}

          <div className="flex items-center gap-3 sm:gap-4 text-xs text-gray-500 flex-wrap">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
              {event.startTime && event.endTime
                ? `${event.startTime} às ${event.endTime} • ${event.workload}`
                : event.workload}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
              {event.status === 'Cancelado'
                ? `${event.enrolledSlots} inscrições históricas`
                : `${event.enrolledSlots} / ${event.totalSlots} vagas ocupadas`}
            </span>
            <span className="flex items-center gap-1 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{event.location.split('-')[0]}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 flex-shrink-0">
        {isRegistered ? (
          <Badge variant="success" className="px-3 py-1.5 text-xs">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Inscrito
          </Badge>
        ) : isSoldOut ? (
          <Badge variant="danger" className="px-3 py-1.5 text-xs">
            {event.status}
          </Badge>
        ) : (
          <Button
            variant="primary"
            size="sm"
            isLoading={isActionLoading}
            onClick={() => onActionClick?.(event)}
            className="w-full sm:w-auto"
          >
            {actionLabel || 'Inscrever-se'}
          </Button>
        )}
      </div>
    </article>
  );
};

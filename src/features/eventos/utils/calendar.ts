import type { EventItem } from '../types/event.types';

function formatGoogleDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function foldIcsLine(line: string): string {
  const limit = 75;
  if (line.length <= limit) return line;

  const parts: string[] = [];
  let remaining = line;
  while (remaining.length > limit) {
    parts.push(remaining.slice(0, limit));
    remaining = ` ${remaining.slice(limit)}`;
  }
  parts.push(remaining);
  return parts.join('\r\n');
}

export function getGoogleCalendarUrl(event: EventItem, appUrl: string): string | null {
  if (event.status === 'Cancelado') return null;

  const start = new Date(event.rawStartDate || event.startDate);
  const end = new Date(event.rawEndDate || event.endDate || event.rawStartDate || event.startDate);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
    details: `${event.description}\n\nEvento no SGE-IFCE: ${appUrl}/aluno/eventos/${event.id}`,
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function createEventIcs(event: EventItem, appUrl: string, includeActivities = false): string | null {
  if (event.status === 'Cancelado') return null;

  const stamp = formatIcsDate(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SGE-IFCE//Gestao de Eventos//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  const eventStart = new Date(event.rawStartDate || event.startDate);
  const eventEnd = new Date(event.rawEndDate || event.endDate || event.rawStartDate || event.startDate);

  lines.push(
    'BEGIN:VEVENT',
    `UID:event-${event.id}@sge-ifce`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatIcsDate(eventStart)}`,
    `DTEND:${formatIcsDate(eventEnd)}`,
    `SUMMARY:${escapeIcs(event.title)}`,
    `DESCRIPTION:${escapeIcs(`${event.description}\n${appUrl}/aluno/eventos/${event.id}`)}`,
    `LOCATION:${escapeIcs(event.location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT'
  );

  if (includeActivities) {
    for (const activity of event.activities || []) {
      if (!activity.startDate) continue;
      const activityStart = new Date(activity.startDate);
      const activityEnd = activity.endDate ? new Date(activity.endDate) : new Date(activityStart.getTime() + 60 * 60 * 1000);

      lines.push(
        'BEGIN:VEVENT',
        `UID:activity-${activity.id}@sge-ifce`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${formatIcsDate(activityStart)}`,
        `DTEND:${formatIcsDate(activityEnd)}`,
        `SUMMARY:${escapeIcs(activity.title)}`,
        `DESCRIPTION:${escapeIcs(`${activity.description || ''}${activity.speaker ? `\nResponsável: ${activity.speaker}` : ''}`.trim())}`,
        `LOCATION:${escapeIcs(activity.location || event.location)}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    }
  }

  lines.push('END:VCALENDAR');
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}

export function downloadIcs(event: EventItem, includeActivities = false): void {
  const ics = createEventIcs(event, window.location.origin, includeActivities);
  if (!ics) return;

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sge-ifce-${event.id}${includeActivities ? '-programacao' : ''}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

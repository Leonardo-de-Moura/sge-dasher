import { httpRequest } from '../../../shared/api/httpClient';
import {
  formatDayMonthPtBr,
  formatIsoToDatePtBr,
  formatIsoToTimePtBr,
} from '../../../shared/utils/formatters';
import type {
  CreateEventRequest,
  DashboardStats,
  EventItem,
  UpdateEventRequest,
} from '../types/event.types';

interface RawEventDto {
  id: string | number;
  title: string;
  description: string;
  category: string;
  modality: EventItem['modality'];
  startDate: string;
  endDate?: string;
  dayMonth?: string;
  workload: string;
  location: string;
  totalSlots: number;
  enrolledSlots: number;
  status: EventItem['status'];
  imageUrl?: string;
  organizerId?: string;
  organizerName?: string;
  organizerEmail?: string;
  activities?: EventItem['activities'];
}

export function mapRawEventToItem(ev: RawEventDto): EventItem {
  return {
    id: String(ev.id),
    title: ev.title,
    description: ev.description,
    category: ev.category,
    modality: ev.modality,
    rawStartDate: ev.startDate,
    rawEndDate: ev.endDate,
    startDate: formatIsoToDatePtBr(ev.startDate),
    endDate: ev.endDate ? formatIsoToDatePtBr(ev.endDate) : undefined,
    startTime: formatIsoToTimePtBr(ev.startDate),
    endTime: ev.endDate ? formatIsoToTimePtBr(ev.endDate) : undefined,
    dayMonth: ev.dayMonth || formatDayMonthPtBr(ev.startDate),
    workload: ev.workload,
    location: ev.location,
    totalSlots: ev.totalSlots,
    enrolledSlots: ev.enrolledSlots,
    status: ev.status,
    imageUrl: ev.imageUrl,
    organizerId: ev.organizerId,
    organizerName: ev.organizerName,
    organizerEmail: ev.organizerEmail,
    activities: ev.activities || [],
  };
}

export const eventsService = {
  getEvents: async (params?: {
    search?: string;
    category?: string;
    modality?: string;
    status?: string;
  }): Promise<EventItem[]> => {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.category && params.category !== 'Todos') query.append('category', params.category);
    if (params?.modality) query.append('modality', params.modality);
    if (params?.status) query.append('status', params.status);

    const qs = query.toString();
    const raw = await httpRequest<RawEventDto[]>(qs ? `/events?${qs}` : '/events');
    return raw.map(mapRawEventToItem);
  },

  getEventById: async (id: string): Promise<EventItem> => {
    const raw = await httpRequest<RawEventDto>(`/events/${encodeURIComponent(id)}`);
    return mapRawEventToItem(raw);
  },

  createEvent: async (data: CreateEventRequest): Promise<EventItem> => {
    const raw = await httpRequest<RawEventDto>('/events', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return mapRawEventToItem(raw);
  },

  updateEvent: async (id: string, data: UpdateEventRequest): Promise<EventItem> => {
    const raw = await httpRequest<RawEventDto>(`/events/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return mapRawEventToItem(raw);
  },

  deleteEvent: (id: string): Promise<void> =>
    httpRequest<void>(`/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getDashboardStats: (): Promise<DashboardStats> =>
    httpRequest<DashboardStats>('/events/dashboard/stats'),

  getManagedEvents: (): Promise<EventItem[]> =>
    httpRequest<RawEventDto[]>('/events/managed').then((events) =>
      events.map(mapRawEventToItem)
    ),

  getPerformanceDashboard: async (filter: {
    startDateFrom?: string;
    startDateTo?: string;
    category?: string;
    status?: string;
    eventId?: string;
    organizerId?: string;
  } = {}): Promise<import('../types/event.types').PerformanceDashboard> => {
    const query = new URLSearchParams();
    if (filter.startDateFrom) query.set('startDateFrom', filter.startDateFrom);
    if (filter.startDateTo) query.set('startDateTo', filter.startDateTo);
    if (filter.category && filter.category !== 'Todos') query.set('category', filter.category);
    if (filter.status && filter.status !== 'Todos') query.set('status', filter.status);
    if (filter.eventId) query.set('eventId', filter.eventId);
    if (filter.organizerId) query.set('organizerId', filter.organizerId);

    const path = query.toString()
      ? `/events/dashboard/performance?${query.toString()}`
      : '/events/dashboard/performance';
    return httpRequest<import('../types/event.types').PerformanceDashboard>(path);
  },
};

import { useCallback, useEffect, useState } from 'react';
import { eventsService } from '../services/eventsService';
import type { DashboardStats, EventItem } from '../types/event.types';

export function useEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const list = await eventsService.getEvents();
      setEvents(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar eventos.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { events, setEvents, isLoading, error, reload };
}

export function useTeacherDashboardData() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [eventsList, statsData] = await Promise.all([
        eventsService.getEvents(),
        eventsService.getDashboardStats().catch(() => null),
      ]);
      setEvents(eventsList);
      setStats(statsData);
    } catch (err: unknown) {
      setError((err as Error).message || 'Erro ao carregar dados do docente.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { events, stats, isLoading, error, reload };
}

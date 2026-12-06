import { useCallback, useEffect, useState } from 'react';
import { eventsService } from '../services/eventsService';
import type { DashboardStats, EventItem, PerformanceDashboard, PerformanceDashboardFilter } from '../types/event.types';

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

export function useManagedEvents() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setEvents(await eventsService.getManagedEvents());
    } catch (err: unknown) {
      setError((err as Error).message || 'Falha ao carregar seus eventos.');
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
        eventsService.getManagedEvents(),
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

export function usePerformanceDashboard(initialFilter: PerformanceDashboardFilter = {}) {
  const [filter, setFilter] = useState<PerformanceDashboardFilter>(initialFilter);
  const [dashboard, setDashboard] = useState<PerformanceDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async (nextFilter: PerformanceDashboardFilter = filter) => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await eventsService.getPerformanceDashboard(nextFilter);
      setDashboard(data);
      setFilter(nextFilter);
    } catch (err: unknown) {
      setError((err as Error).message || 'Erro ao carregar o desempenho.');
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void reload(initialFilter);
  }, []); // A carga inicial acompanha os filtros fornecidos pela rota.

  return { dashboard, filter, setFilter, isLoading, error, reload };
}

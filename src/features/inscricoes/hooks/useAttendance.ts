import { useCallback, useEffect, useState } from 'react';
import { attendanceService } from '../services/attendanceService';
import type { ParticipantAttendance } from '../types/registration.types';

export function useAttendance(eventId: string) {
  const [attendances, setAttendances] = useState<ParticipantAttendance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!eventId) {
      setAttendances([]);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      const list = await attendanceService.getEventAttendance(eventId);
      setAttendances(list);
    } catch (err: unknown) {
      setError((err as Error).message || 'Erro ao carregar lista de presença.');
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { attendances, setAttendances, isLoading, error, reload };
}

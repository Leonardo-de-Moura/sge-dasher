import { z } from 'zod';

export const eventSchema = z.object({
  title: z.string().trim().min(3, 'Informe o título do evento.'),
  category: z.string().min(1, 'Selecione uma categoria.'),
  modality: z.enum(['Presencial', 'Online', 'Híbrido']),
  meetingUrl: z.string().max(2048, 'O link deve ter no máximo 2048 caracteres.').optional(),
  description: z.string().trim().min(10, 'Descreva o evento com pelo menos 10 caracteres.'),
  startDate: z.string().min(1, 'Informe a data de início.'),
  startTime: z.string().min(1, 'Informe o horário de início.'),
  endDate: z.string().optional(),
  endTime: z.string().min(1, 'Informe o horário de término.'),
  workload: z.string().trim().min(1, 'Informe a carga horária.'),
  location: z.string().trim().min(3, 'Informe o local do evento.'),
  totalSlots: z.number({ error: 'Informe o número de vagas.' })
    .int('Informe um número inteiro de vagas.')
    .min(1, 'Informe ao menos 1 vaga.'),
}).refine((data) => {
  const start = new Date(`${data.startDate}T${data.startTime}:00`).getTime();
  const end = new Date(`${data.endDate || data.startDate}T${data.endTime}:00`).getTime();
  return Number.isFinite(start) && Number.isFinite(end) && end >= start;
}, {
  message: 'A data e o horário de término não podem ser anteriores ao início.', path: ['endDate'],
}).refine((data) => {
  if (data.modality !== 'Online') return true;
  try { return new URL(data.meetingUrl || '').protocol === 'https:'; } catch { return false; }
}, { message: 'Informe um link HTTPS válido para a reunião online.', path: ['meetingUrl'] })
;

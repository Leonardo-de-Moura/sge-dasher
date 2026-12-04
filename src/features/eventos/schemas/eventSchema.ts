import { z } from 'zod';

export const eventSchema = z
  .object({
    title: z.string().trim().min(3, 'Informe o título do evento.'),
    category: z.string().min(1, 'Selecione uma categoria.'),
    modality: z.enum(['Presencial', 'Online', 'Híbrido']),
    description: z.string().trim().min(10, 'Descreva o evento com pelo menos 10 caracteres.'),
    startDate: z.string().min(1, 'Informe a data de início.'),
    startTime: z.string().min(1, 'Informe o horário de início.'),
    endDate: z.string().optional(),
    endTime: z.string().min(1, 'Informe o horário de término.'),
    workload: z.string().trim().min(1, 'Informe a carga horária.'),
    location: z.string().trim().min(3, 'Informe o local do evento.'),
    totalSlots: z
      .number({ error: 'Informe o número de vagas.' })
      .int('Informe um número inteiro de vagas.')
      .min(1, 'Informe ao menos 1 vaga.'),
  })
  .refine(
    (data) => {
      const effectiveEnd = data.endDate || data.startDate;
      return effectiveEnd >= data.startDate;
    },
    {
      message: 'A data de término não pode ser anterior à data de início.',
      path: ['endDate'],
    }
  )
  .refine(
    (data) => {
      const effectiveEnd = data.endDate || data.startDate;
      if (effectiveEnd === data.startDate) {
        return data.endTime > data.startTime;
      }
      return true;
    },
    {
      message: 'O horário de término deve ser posterior ao de início.',
      path: ['endTime'],
    }
  );

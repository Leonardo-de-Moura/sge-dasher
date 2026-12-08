import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Calendar, Clock, GripVertical, Image as ImageIcon, MapPin, Plus, Save, Trash2, Users } from 'lucide-react';
import type { z } from 'zod';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { Input } from '../../../shared/ui/Input';
import { Select } from '../../../shared/ui/Select';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { formatDayMonthPtBr, toInputDateValue } from '../../../shared/utils/formatters';
import { eventSchema } from '../schemas/eventSchema';
import { eventsService } from '../services/eventsService';

type EventFormValues = z.infer<typeof eventSchema>;

const CATEGORY_OPTIONS = [
  { value: 'Congresso', label: 'Congresso / Simpósio' },
  { value: 'Minicurso', label: 'Minicurso' },
  { value: 'Palestra', label: 'Palestra' },
  { value: 'Workshop', label: 'Workshop' },
  { value: 'Extensão', label: 'Projeto de Extensão' },
];

interface ActivityDraft {
  id: string;
  title: string;
  description: string;
  type: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  speaker: string;
  location: string;
  availableSlots?: number;
  order: number;
}

const MODALITY_OPTIONS = [
  { value: 'Presencial', label: 'Presencial' },
  { value: 'Online', label: 'Online' },
  { value: 'Híbrido', label: 'Híbrido' },
];

export const CreateEventPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [isLoadingInitial, setIsLoadingInitial] = useState(isEditMode);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityDraft[]>([]);
  const [initialStartMinute, setInitialStartMinute] = useState<number | null>(null);
  const [initialEndMinute, setInitialEndMinute] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      category: 'Congresso',
      modality: 'Presencial',
      meetingUrl: '',
      description: '',
      startDate: '',
      startTime: '08:00',
      endDate: '',
      endTime: '12:00',
      workload: '4 horas',
      location: 'Auditório Principal - Campus Cedro',
      totalSlots: 50,
    },
  });

  useEffect(() => {
    return () => {
      if (bannerPreview) {
        URL.revokeObjectURL(bannerPreview);
      }
    };
  }, [bannerPreview]);

  useEffect(() => {
    if (!id) return;
    let active = true;

    eventsService
      .getEventForManagement(id)
      .then((ev) => {
        if (!active) return;
        setInitialStartMinute(Math.floor(Date.parse(ev.rawStartDate || '') / 60_000));
        setInitialEndMinute(Math.floor(Date.parse(ev.rawEndDate || '') / 60_000));
        setActivities((ev.activities || []).map((activity, index) => {
          const start = activity.startDate ? new Date(activity.startDate) : null;
          const end = activity.endDate ? new Date(activity.endDate) : null;
          return {
            id: activity.id,
            title: activity.title,
            description: activity.description || '',
            type: activity.type || '',
            startDate: start ? start.toISOString().slice(0, 10) : toInputDateValue(ev.rawStartDate || ev.startDate),
            startTime: start ? start.toISOString().slice(11, 16) : '08:00',
            endDate: end ? end.toISOString().slice(0, 10) : toInputDateValue(ev.rawEndDate || ev.endDate || ev.startDate),
            endTime: end ? end.toISOString().slice(11, 16) : '09:00',
            speaker: activity.speaker || '',
            location: activity.location || ev.location,
            availableSlots: activity.availableSlots,
            order: activity.order || index + 1,
          };
        }));
        reset({
          title: ev.title,
          category: ev.category,
          modality: ev.modality,
          meetingUrl: ev.meetingUrl || '',
          description: ev.description,
          startDate: toInputDateValue(ev.rawStartDate || ev.startDate),
          startTime: ev.startTime || '08:00',
          endDate: toInputDateValue(ev.rawEndDate || ev.endDate || ev.startDate),
          endTime: ev.endTime || '12:00',
          workload: ev.workload,
          location: ev.location,
          totalSlots: ev.totalSlots,
        });
      })
      .catch((err: unknown) => {
        toast.error((err as Error).message || 'Não foi possível carregar o evento.');
        navigate('/professor/gerenciar', { replace: true });
      })
      .finally(() => {
        if (active) setIsLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [id, navigate, reset, toast]);

  const addActivity = () => {
    setActivities((current) => [
      ...current,
      {
        id: '',
        title: '',
        description: '',
        type: '',
        startDate: '',
        startTime: '08:00',
        endDate: '',
        endTime: '09:00',
        speaker: '',
        location: '',
        availableSlots: undefined,
        order: current.length + 1,
      },
    ]);
  };

  const updateActivity = (index: number, field: keyof ActivityDraft, value: string | number | undefined) => {
    setActivities((current) => current.map((activity, activityIndex) =>
      activityIndex === index ? { ...activity, [field]: value } : activity
    ));
  };

  const removeActivity = (index: number) => {
    setActivities((current) => current
      .filter((_, activityIndex) => activityIndex !== index)
      .map((activity, activityIndex) => ({ ...activity, order: activityIndex + 1 })));
  };

  const moveActivity = (index: number, direction: -1 | 1) => {
    setActivities((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next.map((activity, activityIndex) => ({ ...activity, order: activityIndex + 1 }));
    });
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (bannerPreview) URL.revokeObjectURL(bannerPreview);
    setBannerPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (values: EventFormValues) => {
    const startIso = new Date(`${values.startDate}T${values.startTime}:00`).toISOString();
    const endDateVal = values.endDate || values.startDate;
    const endIso = new Date(`${endDateVal}T${values.endTime}:00`).toISOString();
    const startMinute = Math.floor(Date.parse(startIso) / 60_000);
    const endMinute = Math.floor(Date.parse(endIso) / 60_000);
    const startChanged = isEditMode && initialStartMinute !== null && startMinute !== initialStartMinute;
    const scheduleChanged = !isEditMode || startChanged || (initialEndMinute !== null && endMinute !== initialEndMinute);
    if ((!isEditMode || startChanged) && new Date(startIso).getTime() < Date.now() + 24 * 60 * 60 * 1000) {
      toast.error('O início do evento deve ocorrer pelo menos 24 horas após o horário atual.');
      return;
    }
    if (scheduleChanged && new Date(endIso).getTime() - new Date(startIso).getTime() < 15 * 60 * 1000) {
      toast.error('O evento deve durar pelo menos 15 minutos.');
      return;
    }

    const invalidActivity = activities.find((activity) =>
      !activity.title.trim() ||
      (activity.availableSlots !== undefined && activity.availableSlots < 1) ||
      (activity.startDate && activity.endDate && `${activity.endDate}T${activity.endTime}` < `${activity.startDate}T${activity.startTime}`)
    );
    if (invalidActivity) {
      toast.error('Revise os títulos, vagas e horários das atividades antes de salvar.');
      return;
    }

    const payload = {
      title: values.title,
      description: values.description,
      category: values.category,
      modality: values.modality,
      meetingUrl: values.modality === 'Online' ? values.meetingUrl?.trim() : undefined,
      startDate: startIso,
      endDate: endIso,
      workload: values.workload,
      location: values.location,
      totalSlots: values.totalSlots,
      dayMonth: formatDayMonthPtBr(values.startDate),
      activities: activities.map((activity, index) => {
        const activityStart = activity.startDate
          ? new Date(`${activity.startDate}T${activity.startTime || '08:00'}:00`).toISOString()
          : undefined;
        const activityEnd = activity.endDate
          ? new Date(`${activity.endDate}T${activity.endTime || '09:00'}:00`).toISOString()
          : undefined;
        return {
          id: activity.id,
          title: activity.title,
          description: activity.description || undefined,
          type: activity.type || undefined,
          time: activity.startDate
            ? `${activity.startTime || '08:00'} - ${activity.endTime || '09:00'}`
            : 'Horário a definir',
          startDate: activityStart,
          endDate: activityEnd,
          speaker: activity.speaker || undefined,
          location: activity.location || undefined,
          availableSlots: activity.availableSlots,
          order: index + 1,
        };
      }),
    };

    try {
      if (isEditMode && id) {
        await eventsService.updateEvent(id, payload);
        toast.success('Edição salva. Participantes confirmados podem receber e-mail quando informações relevantes forem alteradas.');
      } else {
        await eventsService.createEvent(payload);
        toast.success('Evento criado e publicado com sucesso!');
      }
      navigate('/professor/gerenciar');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível salvar o evento.');
    }
  };

  return (
    <DashboardLayout
      title={isEditMode ? 'Editar Evento' : 'Criar Novo Evento'}
      subtitle={
        isEditMode
          ? 'Atualize informações, carga horária, local ou limite de vagas'
          : 'Preencha os dados do evento acadêmico para abrir inscrições'
      }
    >
      <div className="max-w-3xl mx-auto space-y-5">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate(-1)}
        >
          Voltar
        </Button>

        {isLoadingInitial ? (
          <CardSkeleton count={2} />
        ) : (
          <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Título do evento"
                required
                placeholder="Ex.: Semana de Tecnologia e Inovação do IFCE"
                error={errors.title?.message}
                {...register('title')}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Categoria"
                  required
                  options={CATEGORY_OPTIONS}
                  error={errors.category?.message}
                  {...register('category')}
                />
                <Select
                  label="Modalidade"
                  required
                  options={MODALITY_OPTIONS}
                  error={errors.modality?.message}
                  {...register('modality')}
                />
              </div>

              {watch('modality') === 'Online' && (
                <Input
                  label="Link de acesso à reunião online"
                  type="url"
                  required
                  placeholder="https://..."
                  helperText="Use o link HTTPS da plataforma de reunião."
                  error={errors.meetingUrl?.message}
                  {...register('meetingUrl')}
                />
              )}

              <div className="flex flex-col gap-1.5 text-left">
                <label htmlFor="event-description" className="text-xs sm:text-sm font-semibold text-gray-700">
                  Descrição e objetivos <span className="text-[#A62B26]" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="event-description"
                  rows={4}
                  aria-invalid={Boolean(errors.description)}
                  placeholder="Descreva a proposta do evento, público-alvo e programação resumida..."
                  className={`w-full rounded-xl border ${
                    errors.description ? 'border-[#A62B26]' : 'border-[#DCDCDC]'
                  } bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#006A38]/20 focus:border-[#006A38]`}
                  {...register('description')}
                />
                {errors.description && (
                  <span role="alert" className="text-xs text-[#A62B26] font-medium">
                    {errors.description.message}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Data de início"
                  type="date"
                  required
                  leftIcon={<Calendar className="w-4 h-4" />}
                  error={errors.startDate?.message}
                  {...register('startDate')}
                />
                <Input
                  label="Horário de início"
                  type="time"
                  required
                  leftIcon={<Clock className="w-4 h-4" />}
                  error={errors.startTime?.message}
                  {...register('startTime')}
                />
                <Input
                  label="Data de término"
                  type="date"
                  leftIcon={<Calendar className="w-4 h-4" />}
                  helperText="Opcional para eventos de 1 dia"
                  error={errors.endDate?.message}
                  {...register('endDate')}
                />
                <Input
                  label="Horário de término"
                  type="time"
                  required
                  leftIcon={<Clock className="w-4 h-4" />}
                  error={errors.endTime?.message}
                  {...register('endTime')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="Carga horária"
                  required
                  placeholder="Ex.: 20 horas"
                  error={errors.workload?.message}
                  {...register('workload')}
                />
                <Input
                  label="Quantidade de vagas"
                  type="number"
                  min={1}
                  required
                  leftIcon={<Users className="w-4 h-4" />}
                  error={errors.totalSlots?.message}
                  {...register('totalSlots', { valueAsNumber: true })}
                />
                <Input
                  label="Local ou sala virtual"
                  required
                  leftIcon={<MapPin className="w-4 h-4" />}
                  error={errors.location?.message}
                  {...register('location')}
                />
              </div>

              <section aria-labelledby="event-programming-title" className="rounded-2xl border border-gray-200 p-4 space-y-4 text-left bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 id="event-programming-title" className="text-sm sm:text-base font-bold text-gray-900">Programação e atividades</h2>
                    <p className="text-xs text-gray-500 mt-0.5">Organize palestras, oficinas, mesas-redondas e outros momentos.</p>
                  </div>
                  <Button type="button" variant="outline" size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={addActivity}>Adicionar atividade</Button>
                </div>

                {activities.length === 0 ? (
                  <p className="text-xs text-gray-500 py-2">Nenhuma atividade detalhada. O evento pode ser publicado sem programação.</p>
                ) : (
                  <div className="space-y-3">
                    {activities.map((activity, index) => (
                      <div key={`${activity.id || 'new'}-${index}`} className="rounded-xl border border-gray-200 p-3 sm:p-4 space-y-3 bg-gray-50/50">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-gray-700"><GripVertical className="w-4 h-4 text-gray-400" />Atividade {index + 1}</div>
                          <div className="flex items-center gap-1">
                            <button type="button" disabled={index === 0} onClick={() => moveActivity(index, -1)} className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 disabled:opacity-40 text-xs" aria-label="Mover atividade para cima">↑</button>
                            <button type="button" disabled={index === activities.length - 1} onClick={() => moveActivity(index, 1)} className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 disabled:opacity-40 text-xs" aria-label="Mover atividade para baixo">↓</button>
                            <button type="button" onClick={() => removeActivity(index)} className="min-w-[36px] min-h-[36px] rounded-lg text-[#A62B26] hover:bg-red-50" aria-label="Remover atividade"><Trash2 className="w-4 h-4 mx-auto" /></button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Input label="Título da atividade" required value={activity.title} onChange={(event) => updateActivity(index, 'title', event.target.value)} placeholder="Ex.: Palestra de abertura" />
                          <Input label="Tipo" value={activity.type} onChange={(event) => updateActivity(index, 'type', event.target.value)} placeholder="Palestra, oficina, mesa-redonda" />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs sm:text-sm font-semibold text-gray-700">Descrição</label>
                          <textarea rows={2} value={activity.description} onChange={(event) => updateActivity(index, 'description', event.target.value)} className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <Input label="Data inicial" type="date" value={activity.startDate} onChange={(event) => updateActivity(index, 'startDate', event.target.value)} />
                          <Input label="Horário inicial" type="time" value={activity.startTime} onChange={(event) => updateActivity(index, 'startTime', event.target.value)} />
                          <Input label="Data final" type="date" value={activity.endDate} onChange={(event) => updateActivity(index, 'endDate', event.target.value)} />
                          <Input label="Horário final" type="time" value={activity.endTime} onChange={(event) => updateActivity(index, 'endTime', event.target.value)} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <Input label="Palestrante ou responsável" value={activity.speaker} onChange={(event) => updateActivity(index, 'speaker', event.target.value)} />
                          <Input label="Local" value={activity.location} onChange={(event) => updateActivity(index, 'location', event.target.value)} />
                          <Input label="Vagas da atividade" type="number" min={1} value={activity.availableSlots ?? ''} onChange={(event) => updateActivity(index, 'availableSlots', event.target.value ? Number(event.target.value) : undefined)} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <div className="rounded-2xl border border-dashed border-gray-300 p-4 space-y-3 text-left bg-gray-50/50">
                <label
                  htmlFor="event-banner-upload"
                  className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 text-[#006A38]" aria-hidden="true" />
                  <span>Pré-visualização de cartaz/capa (opcional)</span>
                </label>
                <input
                  id="event-banner-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleBannerChange}
                  className="block w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#C9EEB4] file:text-[#004D26] hover:file:bg-[#b8e49f] cursor-pointer"
                />
                {bannerPreview && (
                  <img
                    src={bannerPreview}
                    alt="Pré-visualização da capa do evento"
                    loading="lazy"
                    className="w-full max-h-48 object-cover rounded-xl border border-gray-200"
                  />
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => navigate('/professor/gerenciar')}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSubmitting}
                  leftIcon={<Save className="w-4 h-4" />}
                >
                  {isEditMode ? 'Salvar alterações' : 'Publicar evento'}
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Calendar, Clock, Image as ImageIcon, MapPin, Save, Users } from 'lucide-react';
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

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      category: 'Congresso',
      modality: 'Presencial',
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
      .getEventById(id)
      .then((ev) => {
        if (!active) return;
        reset({
          title: ev.title,
          category: ev.category,
          modality: ev.modality,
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

    const payload = {
      title: values.title,
      description: values.description,
      category: values.category,
      modality: values.modality,
      startDate: startIso,
      endDate: endIso,
      workload: values.workload,
      location: values.location,
      totalSlots: values.totalSlots,
      dayMonth: formatDayMonthPtBr(values.startDate),
    };

    try {
      if (isEditMode && id) {
        await eventsService.updateEvent(id, payload);
        toast.success('Evento atualizado com sucesso!');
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

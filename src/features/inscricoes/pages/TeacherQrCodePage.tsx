import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { Copy, QrCode, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Select } from '../../../shared/ui/Select';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import { useEvents } from '../../eventos/hooks/useEvents';
import { useEventQrCode } from '../hooks/useEventQrCode';

export const TeacherQrCodePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const { events, isLoading: loadingEvents } = useEvents();

  const [selectedEventId, setSelectedEventId] = useState<string>(searchParams.get('eventId') || '');
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedEventId && events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [events, selectedEventId]);

  const { qrData, isLoading: loadingQr, generate } = useEventQrCode(selectedEventId);

  const appOrigin = (import.meta.env.VITE_PUBLIC_APP_URL as string | undefined)?.trim() || window.location.origin;
  const checkInUrl = qrData ? `${appOrigin}/aluno/check-in?token=${encodeURIComponent(qrData.token)}` : '';

  useEffect(() => {
    let active = true;
    if (!checkInUrl) {
      setQrDataUrl(null);
      return;
    }

    QRCode.toDataURL(checkInUrl, {
      width: 280,
      margin: 2,
      color: { dark: '#004D26', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });

    return () => {
      active = false;
    };
  }, [checkInUrl]);

  const handleGenerate = async (force = false) => {
    try {
      await generate(force);
      toast.success(force ? 'Novo QR Code gerado com sucesso!' : 'QR Code pronto para projeção.');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Erro ao gerar QR Code.');
    }
  };

  const handleCopyToken = async () => {
    if (!qrData?.token) return;
    try {
      await navigator.clipboard.writeText(qrData.token);
      toast.success('Token de check-in copiado para a área de transferência.');
    } catch {
      toast.error('Não foi possível copiar o link automaticamente.');
    }
  };

  return (
    <DashboardLayout
      title="QR Code de Presença"
      subtitle="Gere e projete o QR Code oficial para check-in dos participantes"
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <Card padding="sm">
          <Select
            label="Selecione o evento"
            value={selectedEventId}
            disabled={loadingEvents || events.length === 0}
            onChange={(e) => setSelectedEventId(e.target.value)}
            options={
              events.length > 0
                ? events.map((ev) => ({ value: ev.id, label: ev.title }))
                : [{ value: '', label: 'Nenhum evento encontrado' }]
            }
          />
        </Card>

        {loadingQr ? (
          <CardSkeleton count={1} />
        ) : !selectedEventId ? (
          <EmptyState
            title="Nenhum evento selecionado"
            description="Crie um evento antes de gerar o QR Code de check-in."
          />
        ) : qrData && qrDataUrl ? (
          <Card className="text-center space-y-5">
            <div>
              <h2 className="text-lg font-bold text-gray-900">{qrData.eventTitle}</h2>
              <p className="text-xs text-gray-500 mt-1">
                Válido até {formatDateTimePtBr(qrData.expiresAt)}
              </p>
            </div>

            <div className="inline-flex p-4 rounded-3xl bg-white border-2 border-[#C9EEB4] shadow-sm">
              <img
                src={qrDataUrl}
                alt={`QR Code de check-in do evento ${qrData.eventTitle}`}
                className="w-56 h-56 sm:w-64 sm:h-64"
              />
            </div>

            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-3 text-left space-y-1">
              <p className="text-[11px] font-bold uppercase text-gray-500">Token de check-in</p>
              <p className="text-xs font-mono text-gray-800 break-all">{qrData.token}</p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Button variant="outline" leftIcon={<Copy className="w-4 h-4" />} onClick={handleCopyToken}>
                Copiar token
              </Button>
              <Button
                variant="primary"
                leftIcon={<RefreshCw className="w-4 h-4" />}
                onClick={() => handleGenerate(true)}
              >
                Gerar novo QR Code
              </Button>
            </div>
          </Card>
        ) : (
          <EmptyState
            title="Nenhum QR Code ativo para este evento"
            description="Gere um QR Code agora para liberar o registro de presença dos discentes."
            icon={<QrCode className="w-6 h-6" />}
            actionLabel="Gerar QR Code"
            onAction={() => void handleGenerate(false)}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

import React, { useState } from 'react';
import { Award, CheckCircle2, Download, Search, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { CardSkeleton } from '../../../shared/ui/Skeleton';
import { useToast } from '../../../shared/ui/Toast';
import { useMyCertificates } from '../hooks/useMyCertificates';
import { certificatesService } from '../services/certificatesService';
import type { ValidatedCertificate } from '../types/certificate.types';

export const StudentCertificatesPage: React.FC = () => {
  const toast = useToast();
  const { certificates, isLoading, error, reload } = useMyCertificates();

  const [validationCode, setValidationCode] = useState('');
  const [validating, setValidating] = useState(false);
  const [validatedResult, setValidatedResult] = useState<ValidatedCertificate | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = validationCode.trim();
    if (!code) return;

    try {
      setValidating(true);
      setValidatedResult(null);
      const result = await certificatesService.validateCertificate(code);
      setValidatedResult(result);
      toast.success('Certificado autêntico localizado!');
    } catch (err: unknown) {
      setValidatedResult(null);
      toast.error((err as Error).message || 'Código não encontrado ou certificado revogado.');
    } finally {
      setValidating(false);
    }
  };

  const handleDownload = async (id: string, code: string) => {
    try {
      setDownloadingId(id);
      await certificatesService.downloadCertificatePdf(id, `certificado-${code}.pdf`);
      toast.success('Download do certificado iniciado.');
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível baixar o PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Meus Certificados"
      subtitle="Baixe seus certificados emitidos e valide códigos de autenticidade"
    >
      <div className="space-y-6">
        <Card>
          <form onSubmit={handleValidate} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <ShieldCheck className="w-5 h-5 text-[#006A38]" aria-hidden="true" />
              <h2>Validar autenticidade por código</h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <Input
                  label="Código de validação"
                  placeholder="Ex.: IFCE-CED-2026-CERT-8F4A92"
                  value={validationCode}
                  onChange={(e) => setValidationCode(e.target.value)}
                  leftIcon={<Search className="w-4 h-4" />}
                />
              </div>
              <Button type="submit" variant="primary" isLoading={validating}>
                Verificar código
              </Button>
            </div>

            {validatedResult && (
              <div className="p-4 rounded-2xl bg-[#C9EEB4]/35 border border-[#006A38]/25 text-left space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#004D26]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Certificado válido e autêntico</span>
                </div>
                <p className="text-sm font-bold text-gray-900">{validatedResult.eventTitle}</p>
                <p className="text-xs text-gray-700">
                  Participante: <strong>{validatedResult.participantName}</strong> · Carga horária:{' '}
                  {validatedResult.workload} · Emissão: {validatedResult.issueDate}
                </p>
                <p className="text-[11px] text-gray-600">{validatedResult.institution}</p>
              </div>
            )}
          </form>
        </Card>

        <section aria-label="Certificados emitidos" className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-900">Certificados disponíveis</h2>

          {isLoading ? (
            <CardSkeleton count={3} />
          ) : error ? (
            <EmptyState
              title="Erro ao carregar certificados"
              description={error}
              actionLabel="Tentar novamente"
              onAction={() => void reload()}
            />
          ) : certificates.length === 0 ? (
            <EmptyState
              title="Nenhum certificado emitido ainda"
              description="Após confirmar presença nos eventos, seus certificados ficarão disponíveis aqui."
              icon={<Award className="w-6 h-6" />}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certificates.map((cert) => (
                <Card key={cert.id} padding="sm" className="flex flex-col justify-between gap-4">
                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="success">{cert.workload}</Badge>
                      <span className="text-[11px] text-gray-500">Emitido em {cert.issueDate}</span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 leading-snug">
                      {cert.eventTitle}
                    </h3>
                    <p className="text-xs font-mono text-gray-500 break-all">
                      Código: {cert.validationCode}
                    </p>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    isLoading={downloadingId === cert.id}
                    leftIcon={<Download className="w-4 h-4" />}
                    onClick={() => handleDownload(cert.id, cert.validationCode)}
                  >
                    Baixar PDF
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

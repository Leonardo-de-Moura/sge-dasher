import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, LogIn, Mail, QrCode, User as UserIcon } from 'lucide-react';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { Input } from '../../../shared/ui/Input';
import { useToast } from '../../../shared/ui/Toast';
import { useAuth } from '../../auth/context/AuthContext';
import { attendanceService } from '../services/attendanceService';
import type { CheckInResult } from '../types/registration.types';

export const StudentCheckInPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const initialToken = searchParams.get('token') || '';
  const [token, setToken] = useState(initialToken);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckInResult | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Informe ou escaneie o token do QR Code do evento.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const res = await attendanceService.checkInWithQrCode(
        token.trim(),
        name.trim(),
        email.trim()
      );
      setResult(res);
      toast.success(
        res.status === 'presente'
          ? 'Sua presença já está aprovada neste evento.'
          : res.status === 'ausente'
            ? 'Seu check-in foi registrado, mas a presença foi rejeitada pelo responsável.'
          : res.alreadyRegistered
            ? 'Seu check-in já está registrado e aguarda aprovação docente.'
            : 'Check-in registrado. Sua presença aguarda aprovação docente após o evento.'
      );
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Falha ao confirmar presença.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#C9EEB4] text-[#004D26] flex items-center justify-center">
            <QrCode className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-gray-900">Check-in de Presença</h1>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Entre com sua conta institucional para validar o QR Code e registrar sua presença no evento.
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<LogIn className="w-4 h-4" />}
            onClick={() => navigate('/login/aluno', { state: { returnTo } })}
          >
            Entrar como aluno para continuar
          </Button>
          <Link
            to="/bem-vindo"
            className="inline-flex min-h-[44px] items-center justify-center text-xs font-semibold text-gray-600 hover:text-gray-900"
          >
            Ir para a página inicial
          </Link>
        </Card>
      </main>
    );
  }

  return (
    <DashboardLayout
      title="Check-in por QR Code"
      subtitle="Confirme sua participação em atividades presenciais ou híbridas"
    >
      <div className="max-w-xl mx-auto space-y-5">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/aluno/inicio')}
        >
          Voltar ao início
        </Button>

        {result ? (
          <Card className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#C9EEB4] text-[#004D26] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {result.status === 'presente'
                ? 'Presença aprovada'
                : result.status === 'ausente' ? 'Presença rejeitada' : 'Check-in realizado'}
            </h2>
            <p className="text-sm text-gray-600">
              Evento: <strong>{result.eventTitle}</strong>
            </p>
            <p className="text-sm text-gray-600">
              {result.status === 'presente'
                ? 'Sua presença foi aprovada pelo responsável pelo evento.'
                : result.status === 'ausente'
                  ? 'O responsável pelo evento rejeitou esta presença. Entre em contato com o professor se houver um engano.'
                  : 'Seu check-in foi registrado durante o evento. O certificado ficará disponível após a aprovação docente.'}
            </p>
            <Button variant="primary" onClick={() => navigate('/aluno/inicio')}>
              Voltar ao início
            </Button>
          </Card>
        ) : (
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-left"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <Input
                label="Código / Token do QR Code"
                required
                placeholder="Cole o token ou escaneie o QR Code do evento"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                leftIcon={<QrCode className="w-4 h-4" />}
              />

              <Input
                label="Nome completo"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<UserIcon className="w-4 h-4" />}
              />

              <Input
                label="E-mail institucional"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Button type="submit" variant="primary" size="lg" fullWidth isLoading={submitting}>
                Confirmar presença
              </Button>
            </form>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

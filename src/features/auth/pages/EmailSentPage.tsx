import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { useToast } from '../../../shared/ui/Toast';
import { authService } from '../services/authService';

interface EmailSentState {
  email?: string;
  purpose?: 'confirmation' | 'password-reset';
  alreadyConfirmed?: boolean;
}

export const EmailSentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [requestingEmail, setRequestingEmail] = useState(false);
  const [email, setEmail] = useState(((location.state as EmailSentState | null)?.email ?? '').trim());
  const [cooldown, setCooldown] = useState(0);

  const state = location.state as EmailSentState | null;
  const purpose = state?.purpose ?? 'password-reset';
  const alreadyConfirmed = state?.alreadyConfirmed ?? false;
  const isConfirmation = purpose === 'confirmation';

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((remaining) => remaining - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const handleRequestEmail = async () => {
    if (!email || cooldown > 0) return;
    setRequestingEmail(true);
    try {
      if (isConfirmation) {
        await authService.requestConfirmationEmail(email);
      } else {
        await authService.forgotPassword(email);
      }
      toast.success(`E-mail reenviado para ${email}.`);
      setCooldown(60);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível reenviar o e-mail.');
    } finally {
      setRequestingEmail(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center py-2">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#C9EEB4]/50 text-[#006A38] mb-4"
          aria-hidden="true"
        >
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
          {alreadyConfirmed
            ? 'Cadastro confirmado!'
            : isConfirmation
              ? 'Confirme seu e-mail'
              : 'E-mail enviado!'}
        </h1>

        <p className="text-xs sm:text-sm text-gray-600 mb-4 leading-relaxed">
          {alreadyConfirmed ? (
            <>Seu cadastro foi confirmado. Agora você já pode entrar no sistema.</>
          ) : isConfirmation ? (
            <>
              Enviamos um link de confirmação para <strong>{email || 'seu e-mail institucional'}</strong>.
              Confirme o endereço para ativar sua conta.
            </>
          ) : (
            <>
              Caso o e-mail <strong>{email || 'informado'}</strong> esteja cadastrado corretamente,
              você receberá as instruções para definir uma nova senha.
            </>
          )}
        </p>

        <p className="text-xs text-gray-500 mb-6 leading-relaxed">
          {!alreadyConfirmed &&
            'Caso não tenha recebido a mensagem, verifique o endereço e a caixa de spam.'}
        </p>

        {!alreadyConfirmed && !email && (
          <div className="mb-3 text-left">
            <Input
              label="E-mail institucional"
              type="email"
              required
              autoComplete="email"
              placeholder="Digite seu e-mail institucional"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        )}

        <div className="space-y-3">
          {!alreadyConfirmed && (
            <Button
              variant="outline"
              size="md"
              fullWidth
              isLoading={requestingEmail}
              disabled={!email || cooldown > 0}
              leftIcon={<RefreshCw className="w-4 h-4 text-[#006A38]" />}
              onClick={handleRequestEmail}
            >
              {cooldown > 0
                ? `Aguarde ${cooldown}s para reenviar`
                : isConfirmation
                  ? 'Reenviar confirmação'
                  : 'Reenviar instruções'}
            </Button>
          )}
          <Button variant="primary" size="md" fullWidth onClick={() => navigate('/login/aluno')}>
            Voltar para o login
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { getLoginRouteForRole, normalizeRole } from '../../../shared/config/roles';
import { authService } from '../services/authService';

type ConfirmationState = 'loading' | 'success' | 'error';

export const ConfirmEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const confirmationRequest = useRef<{
    token: string;
    promise: ReturnType<typeof authService.confirmEmail>;
  } | null>(null);
  const [state, setState] = useState<ConfirmationState>('loading');
  const [email, setEmail] = useState('');
  const [requestingConfirmation, setRequestingConfirmation] = useState(false);
  const [requestMessage, setRequestMessage] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState('error');
      return;
    }
    if (confirmationRequest.current?.token !== token) {
      confirmationRequest.current = { token, promise: authService.confirmEmail(token) };
    }
    let active = true;
    confirmationRequest.current.promise
      .then((result) => {
        if (!active) return;
        setState('success');
        navigate(getLoginRouteForRole(normalizeRole(result.role)), {
          replace: true,
          state: { email: result.email, emailConfirmed: true },
        });
      })
      .catch(() => {
        if (active) setState('error');
      });

    return () => {
      active = false;
    };
  }, [navigate, token]);

  const handleRequestConfirmation = async () => {
    setRequestingConfirmation(true);
    setRequestError(null);
    setRequestMessage(null);
    try {
      await authService.requestConfirmationEmail(email);
      setRequestMessage('Se o cadastro estiver pendente, enviaremos um novo link de confirmação.');
    } catch (err: unknown) {
      setRequestError((err as Error).message || 'Não foi possível solicitar outro link.');
    } finally {
      setRequestingConfirmation(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center py-2">
        {state === 'loading' ? (
          <>
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-[#006A38]" aria-hidden="true" />
            <h1 className="text-xl font-bold text-gray-900">Confirmando seu e-mail...</h1>
          </>
        ) : state === 'success' ? (
          <>
            <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-[#006A38]" aria-hidden="true" />
            <h1 className="mb-2 text-xl font-bold text-gray-900">E-mail confirmado!</h1>
            <p className="mb-6 text-sm text-gray-600">
              Sua conta está ativa. Estamos levando você para o login.
            </p>
          </>
        ) : (
          <>
            <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-amber-600" aria-hidden="true" />
            <h1 className="mb-2 text-xl font-bold text-gray-900">Link inválido ou expirado</h1>
            <p className="mb-5 text-sm text-gray-600">
              Informe o e-mail usado no cadastro para solicitar um novo link de confirmação.
            </p>
            {requestError && (
              <p role="alert" className="mb-3 text-left text-sm text-red-700">
                {requestError}
              </p>
            )}
            {requestMessage && (
              <p role="status" className="mb-3 text-left text-sm text-green-800">
                {requestMessage}
              </p>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleRequestConfirmation();
              }}
              className="space-y-4 text-left"
            >
              <Input
                label="E-mail institucional"
                type="email"
                required
                autoComplete="email"
                placeholder="Digite seu e-mail institucional"
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={requestingConfirmation}
                disabled={!email.trim()}
              >
                Reenviar e-mail de confirmação
              </Button>
            </form>
          </>
        )}
      </div>
    </AuthLayout>
  );
};

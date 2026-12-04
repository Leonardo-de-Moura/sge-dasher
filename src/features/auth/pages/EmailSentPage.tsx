import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { useToast } from '../../../shared/ui/Toast';
import { authService } from '../services/authService';

export const EmailSentPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [resending, setResending] = useState(false);

  const email = (location.state as { email?: string } | null)?.email || 'seu e-mail institucional';

  const handleResend = async () => {
    setResending(true);
    try {
      await authService.forgotPassword(email);
      toast.success(`Instruções reenviadas para ${email}.`);
    } catch {
      toast.error('Não foi possível reenviar as instruções.');
    } finally {
      setResending(false);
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
          E-mail <span className="text-[#006A38]">enviado!</span>
        </h1>

        <p className="text-xs sm:text-sm text-gray-600 mb-4 leading-relaxed">
          Caso o e-mail <strong>{email}</strong> esteja cadastrado corretamente, você receberá uma mensagem com as instruções para definir uma nova senha.
        </p>

        <p className="text-xs text-gray-500 mb-6 leading-relaxed">
          Caso não tenha recebido a mensagem, verifique se digitou corretamente o endereço ou olhe na caixa de spam.
        </p>

        <div className="space-y-3">
          <Button
            variant="outline"
            size="md"
            fullWidth
            isLoading={resending}
            leftIcon={<RefreshCw className="w-4 h-4 text-[#006A38]" />}
            onClick={handleResend}
          >
            Reenviar e-mail
          </Button>

          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => navigate('/login/aluno')}
          >
            Voltar para o login
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
};

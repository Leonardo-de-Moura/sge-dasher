import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import type { z } from 'zod';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { resetPasswordSchema } from '../schemas/authSchemas';
import { authService } from '../services/authService';

type ResetFormValues = z.infer<typeof resetPasswordSchema>;

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get('token'), [searchParams]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ResetFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const handleSubmit = async (values: ResetFormValues) => {
    setServerError(null);
    if (!token) {
      setServerError('Token de redefinição ausente ou inválido.');
      return;
    }

    try {
      await authService.resetPassword({
        token,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      setSuccess(true);
    } catch (err: unknown) {
      setServerError((err as Error).message || 'Não foi possível redefinir a senha.');
    }
  };

  if (success) {
    return (
      <AuthLayout>
        <div className="text-center py-2">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#C9EEB4]/50 text-[#006A38] mb-4"
            aria-hidden="true"
          >
            <ShieldCheck className="w-9 h-9" />
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
            Senha <span className="text-[#006A38]">redefinida!</span>
          </h1>

          <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
            Sua senha foi atualizada com sucesso. Agora você pode voltar para o login e continuar usando o sistema.
          </p>

          <Button variant="primary" size="lg" fullWidth onClick={() => navigate('/login/aluno')}>
            Voltar para o login
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div
          className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C9EEB4]/40 text-[#006A38] mb-3"
          aria-hidden="true"
        >
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Defina sua <span className="text-[#006A38]">nova senha</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-2 leading-relaxed">
          Crie uma senha segura para continuar acessando sua conta.
        </p>
      </div>

      {!token && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2 text-left"
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>O link de recuperação está ausente ou inválido. Solicite um novo e-mail de recuperação.</span>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-left"
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <Input
          label="Nova senha"
          type={showPassword ? 'text' : 'password'}
          required
          placeholder="Digite sua nova senha"
          leftIcon={<Lock className="w-4 h-4" />}
          error={form.formState.errors.newPassword?.message}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...form.register('newPassword')}
        />

        <Input
          label="Confirmar nova senha"
          type={showConfirmPassword ? 'text' : 'password'}
          required
          placeholder="Confirme sua nova senha"
          leftIcon={<Lock className="w-4 h-4" />}
          error={form.formState.errors.confirmPassword?.message}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? 'Ocultar confirmação' : 'Mostrar confirmação'}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          }
          {...form.register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={!token}
          isLoading={form.formState.isSubmitting}
        >
          Redefinir senha
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-gray-100 text-center">
        <button
          type="button"
          onClick={() => navigate('/login/aluno')}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Voltar para o login</span>
        </button>
      </div>
    </AuthLayout>
  );
};

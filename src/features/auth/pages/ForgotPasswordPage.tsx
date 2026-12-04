import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, KeyRound, Mail } from 'lucide-react';
import type { z } from 'zod';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { forgotPasswordSchema } from '../schemas/authSchemas';
import { authService } from '../services/authService';

type ForgotFormValues = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<ForgotFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const handleSubmit = async (values: ForgotFormValues) => {
    setServerError(null);
    try {
      await authService.forgotPassword(values.email);
      navigate('/email-enviado', {
        state: { email: values.email, purpose: 'password-reset' },
      });
    } catch (err: unknown) {
      setServerError(
        (err as Error).message || 'Não foi possível processar a solicitação. Tente novamente.'
      );
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div
          className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#C9EEB4]/40 text-[#006A38] mb-3"
          aria-hidden="true"
        >
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Esqueceu sua <span className="text-[#006A38]">senha?</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-2 leading-relaxed">
          Insira seu endereço de e-mail institucional para receber as instruções de redefinição.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-left"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <Input
          label="E-mail Institucional"
          type="email"
          required
          placeholder="Digite o seu e-mail"
          leftIcon={<Mail className="w-4 h-4" />}
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={form.formState.isSubmitting}
        >
          Continuar
        </Button>
      </form>

      <div className="mt-6 pt-5 border-t border-gray-100 text-center">
        <Link
          to="/login/aluno"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs text-gray-600 hover:text-gray-900 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Voltar para o login</span>
        </Link>
      </div>
    </AuthLayout>
  );
};

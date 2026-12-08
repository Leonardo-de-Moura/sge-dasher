import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, Hash, Info, Lock, Mail, RefreshCw, User } from 'lucide-react';
import type { z } from 'zod';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { ApiError } from '../../../shared/api/httpClient';
import { registerStudentSchema, registerTeacherSchema } from '../schemas/authSchemas';
import { authService } from '../services/authService';

type StudentFormValues = z.infer<typeof registerStudentSchema>;
type TeacherFormValues = z.infer<typeof registerTeacherSchema>;

export const RegisterPage: React.FC<{ roleVariant: 'Aluno' | 'Professor' }> = ({ roleVariant }) => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingConfirmationEmail, setPendingConfirmationEmail] = useState<string | null>(null);
  const [requestingConfirmation, setRequestingConfirmation] = useState(false);

  const isTeacher = roleVariant === 'Professor';

  const studentForm = useForm<StudentFormValues>({
    resolver: zodResolver(registerStudentSchema),
    defaultValues: {
      name: '',
      email: '',
      matricula: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: undefined,
    },
  });

  const teacherForm = useForm<TeacherFormValues>({
    resolver: zodResolver(registerTeacherSchema),
    defaultValues: {
      name: '',
      email: '',
      siape: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: undefined,
    },
  });

  const handleStudentSubmit = async (values: StudentFormValues) => {
    setServerError(null);
    setPendingConfirmationEmail(null);
    try {
      const user = await authService.registerStudent({
        name: values.name,
        email: values.email,
        matricula: values.matricula?.trim() || undefined,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate('/email-enviado', {
        replace: true,
        state: {
          email: user.email,
          purpose: 'confirmation',
          alreadyConfirmed: user.emailConfirmed,
        },
      });
    } catch (err: unknown) {
      setServerError((err as Error).message || 'Falha ao realizar cadastro.');
      if (
        err instanceof ApiError &&
        err.statusCode === 409 &&
        /conta cadastrada com este e-mail/i.test(err.message)
      ) {
        setPendingConfirmationEmail(values.email);
      }
    }
  };

  const handleTeacherSubmit = async (values: TeacherFormValues) => {
    setServerError(null);
    setPendingConfirmationEmail(null);
    try {
      const user = await authService.registerTeacher({
        name: values.name,
        email: values.email,
        siape: values.siape,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate('/email-enviado', {
        replace: true,
        state: {
          email: user.email,
          purpose: 'confirmation',
          alreadyConfirmed: user.emailConfirmed,
        },
      });
    } catch (err: unknown) {
      setServerError((err as Error).message || 'Falha ao realizar cadastro.');
      if (
        err instanceof ApiError &&
        err.statusCode === 409 &&
        /conta cadastrada com este e-mail/i.test(err.message)
      ) {
        setPendingConfirmationEmail(values.email);
      }
    }
  };

  const handleRequestConfirmation = async () => {
    if (!pendingConfirmationEmail) return;
    setRequestingConfirmation(true);
    try {
      await authService.requestConfirmationEmail(pendingConfirmationEmail);
      navigate('/email-enviado', {
        replace: true,
        state: { email: pendingConfirmationEmail, purpose: 'confirmation' },
      });
    } catch (err: unknown) {
      setServerError((err as Error).message || 'Não foi possível reenviar o e-mail de confirmação.');
    } finally {
      setRequestingConfirmation(false);
    }
  };

  const form = isTeacher ? teacherForm : studentForm;
  const errors = form.formState.errors as Record<string, { message?: string } | undefined>;

  return (
    <AuthLayout>
      <div className="mb-4">
        <Link
          to="/definir-funcao?action=cadastro"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 px-3.5 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </Link>
      </div>

      <div className="text-center mb-5">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          Crie sua <span className="text-[#006A38]">conta</span>
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Preencha os dados abaixo para criar sua conta no SGE-IFCE (
          {isTeacher ? 'Docente/Servidor' : 'Aluno'})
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

      {pendingConfirmationEmail && (
        <div className="mb-4">
          <Button
            type="button"
            variant="outline"
            size="md"
            fullWidth
            isLoading={requestingConfirmation}
            leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
            onClick={handleRequestConfirmation}
          >
            Reenviar confirmação para {pendingConfirmationEmail}
          </Button>
        </div>
      )}

      {isTeacher ? (
        <form onSubmit={teacherForm.handleSubmit(handleTeacherSubmit)} className="space-y-3.5">
          <Input
            label="Nome completo"
            required
            placeholder="Digite seu nome completo"
            leftIcon={<User className="w-4 h-4" />}
            error={errors.name?.message}
            {...teacherForm.register('name')}
          />
          <Input
            label="E-mail"
            type="email"
            required
            placeholder="Digite seu e-mail"
            leftIcon={<Mail className="w-4 h-4" />}
            error={errors.email?.message}
            {...teacherForm.register('email')}
          />
          <Input
            label="SIAPE"
            required
            placeholder="Digite seu número SIAPE"
            leftIcon={<Hash className="w-4 h-4" />}
            error={errors.siape?.message}
            {...teacherForm.register('siape')}
          />
          <Input
            label="Senha"
            type="password"
            required
            placeholder="Mínimo 8 caracteres (letras e números)"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...teacherForm.register('password')}
          />
          <Input
            label="Confirmar senha"
            type="password"
            required
            placeholder="Confirme sua senha"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.confirmPassword?.message}
            {...teacherForm.register('confirmPassword')}
          />

          <div className="pt-1 text-left">
            <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#006A38] focus:ring-[#006A38]"
                {...teacherForm.register('acceptedTerms')}
              />
              <span>
                Li e concordo com os{' '}
                <a
                  href="/termos-de-uso"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#006A38] underline underline-offset-2 hover:text-[#004D26]"
                >
                  Termos de Uso e Aviso de Privacidade
                </a>{' '}
                do SGE-IFCE.
              </span>
            </label>
            {errors.acceptedTerms?.message && (
              <p role="alert" className="text-xs text-[#A62B26] font-medium mt-1">
                {errors.acceptedTerms.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={teacherForm.formState.isSubmitting}
          >
            Cadastrar
          </Button>
        </form>
      ) : (
        <form onSubmit={studentForm.handleSubmit(handleStudentSubmit)} className="space-y-3.5">
          <Input
            label="Nome completo"
            required
            placeholder="Digite seu nome completo"
            leftIcon={<User className="w-4 h-4" />}
            error={errors.name?.message}
            {...studentForm.register('name')}
          />
          <Input
            label="E-mail"
            type="email"
            required
            placeholder="Digite seu e-mail"
            leftIcon={<Mail className="w-4 h-4" />}
            error={errors.email?.message}
            {...studentForm.register('email')}
          />
          <Input
            label="Matrícula (Opcional)"
            
            placeholder="Digite sua matrícula"
            leftIcon={<Hash className="w-4 h-4" />}
            error={errors.matricula?.message}
            {...studentForm.register('matricula')}
          />
          <Input
            label="Senha"
            type="password"
            required
            placeholder="Mínimo 8 caracteres (letras e números)"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...studentForm.register('password')}
          />
          <Input
            label="Confirmar senha"
            type="password"
            required
            placeholder="Confirme sua senha"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.confirmPassword?.message}
            {...studentForm.register('confirmPassword')}
          />

          <div className="pt-1 text-left">
            <label className="flex items-start gap-2.5 text-xs text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#006A38] focus:ring-[#006A38]"
                {...studentForm.register('acceptedTerms')}
              />
              <span>
                Li e concordo com os{' '}
                <a
                  href="/termos-de-uso"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#006A38] underline underline-offset-2 hover:text-[#004D26]"
                >
                  Termos de Uso e Aviso de Privacidade
                </a>{' '}
                do SGE-IFCE.
              </span>
            </label>
            {errors.acceptedTerms?.message && (
              <p role="alert" className="text-xs text-[#A62B26] font-medium mt-1">
                {errors.acceptedTerms.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={studentForm.formState.isSubmitting}
          >
            Cadastrar
          </Button>
        </form>
      )}

      <div className="mt-5 text-center text-xs text-gray-600">
        Já tem uma conta?{' '}
        <Link
          to={isTeacher ? '/login/professor' : '/login/aluno'}
          className="text-[#006A38] font-bold hover:underline"
        >
          Fazer login
        </Link>
      </div>

      <div className="mt-6 p-3.5 rounded-2xl bg-emerald-50/60 border border-[#C9EEB4] text-left flex gap-2.5">
        <Info className="w-4 h-4 text-[#006A38] flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-[11px] text-gray-700 leading-relaxed">
          <strong className="text-[#006A38] block mb-0.5">Confirmação Institucional:</strong>
          Sua conta fica disponível para inscrições, controle de presença e emissão de certificados.
        </div>
      </div>
    </AuthLayout>
  );
};

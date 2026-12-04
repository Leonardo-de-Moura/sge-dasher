import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import type { z } from 'zod';
import { getDefaultRouteForRole } from '../../../shared/config/roles';
import type { UserRole } from '../../../shared/types/common';
import { AuthLayout } from '../../../shared/layout/AuthLayout';
import { Button } from '../../../shared/ui/Button';
import { Input } from '../../../shared/ui/Input';
import { useToast } from '../../../shared/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { adminBootstrapSchema, loginSchema } from '../schemas/authSchemas';
import { authService } from '../services/authService';

type LoginFormValues = z.infer<typeof loginSchema>;
type AdminSetupFormValues = z.infer<typeof adminBootstrapSchema>;

interface RoleVisualConfig {
  title: string;
  subtitle: string;
  registerPath?: string;
  icon: React.ReactNode;
  accentBg: string;
}

const ROLE_CONFIG: Record<UserRole, RoleVisualConfig> = {
  Aluno: {
    title: 'Acesso Discente',
    subtitle: 'Acesse sua conta institucional de discente',
    registerPath: '/cadastro/aluno',
    icon: <GraduationCap className="w-6 h-6" />,
    accentBg: 'bg-[#C9EEB4]/40 text-[#006A38]',
  },
  Professor: {
    title: 'Acesso Docente',
    subtitle: 'Acesse a sua conta para gerenciar eventos, presenças e certificados',
    registerPath: '/cadastro/professor',
    icon: <BookOpen className="w-6 h-6" />,
    accentBg: 'bg-[#C9EEB4]/40 text-[#006A38]',
  },
  Administrador: {
    title: 'Acesso Administrativo',
    subtitle: 'Supervisão integral do sistema SGE-IFCE Campus Cedro',
    icon: <Shield className="w-6 h-6" />,
    accentBg: 'bg-[#DCE8F8] text-[#1E3A5F]',
  },
};

export const LoginPage: React.FC<{ roleVariant: UserRole }> = ({ roleVariant }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { loginWithCredentials, bootstrapAdmin } = useAuth();
  const navigationState = location.state as
    | { email?: unknown; emailConfirmed?: unknown }
    | null;
  const confirmedEmail = typeof navigationState?.email === 'string' ? navigationState.email : '';
  const emailWasConfirmed = navigationState?.emailConfirmed === true;

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [requiresAdminSetup, setRequiresAdminSetup] = useState(false);
  const [checkingSetup, setCheckingSetup] = useState(roleVariant === 'Administrador');
  const [preferLoginMode, setPreferLoginMode] = useState(false);

  const config = ROLE_CONFIG[roleVariant];

  useEffect(() => {
    let active = true;
    if (roleVariant !== 'Administrador') {
      setRequiresAdminSetup(false);
      setCheckingSetup(false);
      setPreferLoginMode(false);
      return;
    }

    setCheckingSetup(true);
    authService
      .getAdminBootstrapStatus()
      .then((res) => {
        if (active) setRequiresAdminSetup(res.requiresSetup);
      })
      .catch(() => {
        if (active) setRequiresAdminSetup(false);
      })
      .finally(() => {
        if (active) setCheckingSetup(false);
      });

    return () => {
      active = false;
    };
  }, [roleVariant]);

  const showAdminSetupForm = roleVariant === 'Administrador' && requiresAdminSetup && !preferLoginMode;

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email:
        confirmedEmail,
      password: '',
    },
  });

  const adminSetupForm = useForm<AdminSetupFormValues>({
    resolver: zodResolver(adminBootstrapSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const handleLogin = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const loggedUser = await loginWithCredentials(values.email, values.password, roleVariant);
      const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
      navigate(returnTo || getDefaultRouteForRole(loggedUser.role), { replace: true });
    } catch (err: unknown) {
      setServerError((err as Error).message || 'E-mail ou senha incorretos.');
    }
  };

  const handleAdminSetup = async (values: AdminSetupFormValues) => {
    setServerError(null);
    try {
      const adminUser = await bootstrapAdmin({
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      toast.success('Conta de Administrador configurada com sucesso!');
      navigate(getDefaultRouteForRole(adminUser.role), { replace: true });
    } catch (err: unknown) {
      setServerError((err as Error).message || 'Não foi possível configurar o administrador.');
    }
  };

  return (
    <AuthLayout>
      <div className="mb-4">
        <Link
          to="/definir-funcao?action=login"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gray-200 px-3.5 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </Link>
      </div>

      <div className="text-center mb-6">
        <div
          className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3 ${config.accentBg}`}
          aria-hidden="true"
        >
          {config.icon}
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          {showAdminSetupForm ? 'Configurar Administrador' : config.title}
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          {showAdminSetupForm
            ? 'Primeiro acesso detectado: defina a conta de Administrador inicial do campus.'
            : config.subtitle}
        </p>
      </div>

      {emailWasConfirmed && (
        <div
          role="status"
          className="mb-4 rounded-2xl border border-green-200 bg-green-50 p-3 text-left text-sm text-green-800"
        >
          E-mail confirmado. Entre com sua senha para acessar o sistema.
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 text-left"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      {checkingSetup ? (
        <div className="py-8 text-center text-xs sm:text-sm text-gray-500">
          Verificando configuração do Administrador...
        </div>
      ) : showAdminSetupForm ? (
        <form onSubmit={adminSetupForm.handleSubmit(handleAdminSetup)} className="space-y-4">
          <Input
            label="Nome completo"
            type="text"
            required
            placeholder="Nome do administrador"
            leftIcon={<UserIcon className="w-4 h-4" />}
            error={adminSetupForm.formState.errors.name?.message}
            {...adminSetupForm.register('name')}
          />
          <Input
            label="E-mail institucional"
            type="email"
            required
            placeholder="admin@ifce.edu.br"
            leftIcon={<Mail className="w-4 h-4" />}
            error={adminSetupForm.formState.errors.email?.message}
            {...adminSetupForm.register('email')}
          />
          <Input
            label="Senha de administrador"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Mínimo 8 caracteres com letras e números"
            leftIcon={<Lock className="w-4 h-4" />}
            error={adminSetupForm.formState.errors.password?.message}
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
            {...adminSetupForm.register('password')}
          />
          <Input
            label="Confirmar senha"
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="Repita a senha"
            leftIcon={<Lock className="w-4 h-4" />}
            error={adminSetupForm.formState.errors.confirmPassword?.message}
            {...adminSetupForm.register('confirmPassword')}
          />

          <Button
            type="submit"
            variant="admin"
            size="lg"
            fullWidth
            isLoading={adminSetupForm.formState.isSubmitting}
          >
            Criar Administrador e Entrar
          </Button>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => {
                setServerError(null);
                setPreferLoginMode(true);
              }}
              className="text-xs font-semibold text-[#1E3A5F] hover:underline py-2 cursor-pointer"
            >
              Já possui conta ou código administrativo? Entrar
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
          <Input
            label="E-mail institucional"
            type="email"
            required
            autoComplete="email"
            placeholder="Digite seu e-mail institucional"
            leftIcon={<Mail className="w-4 h-4" />}
            error={loginForm.formState.errors.email?.message}
            {...loginForm.register('email')}
          />

          <Input
            label="Senha"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            placeholder="Digite sua senha"
            leftIcon={<Lock className="w-4 h-4" />}
            error={loginForm.formState.errors.password?.message}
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
            {...loginForm.register('password')}
          />

          <div className="flex items-center justify-end text-xs">
            <Link to="/recuperar-senha" className="text-[#006A38] hover:underline font-semibold py-1">
              Esqueceu sua senha?
            </Link>
          </div>

          <Button
            type="submit"
            variant={roleVariant === 'Administrador' ? 'admin' : 'primary'}
            size="lg"
            fullWidth
            isLoading={loginForm.formState.isSubmitting}
          >
            Entrar
          </Button>

          {roleVariant === 'Administrador' && requiresAdminSetup && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setServerError(null);
                  setPreferLoginMode(false);
                }}
                className="text-xs font-semibold text-[#1E3A5F] hover:underline py-2 cursor-pointer"
              >
                Primeiro acesso? Configurar Administrador agora
              </button>
            </div>
          )}
        </form>
      )}

      {config.registerPath && (
        <div className="mt-6 pt-5 border-t border-gray-100 text-center text-xs text-gray-600">
          Ainda não tem uma conta?{' '}
          <Link to={config.registerPath} className="text-[#006A38] font-bold hover:underline">
            Cadastre-se!
          </Link>
        </div>
      )}
    </AuthLayout>
  );
};

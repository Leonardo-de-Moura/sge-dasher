import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, Shield } from 'lucide-react';
import { getLoginRouteForRole } from '../../../shared/config/roles';
import type { UserRole } from '../../../shared/types/common';
import { Logo } from '../../../shared/ui/Logo';
import { RoleSelectionCard } from '../components/RoleSelectionCard';
import { useAuth } from '../context/AuthContext';

export const RoleSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setSelectedRole } = useAuth();
  const action = searchParams.get('action') || 'login';
  const isRegister = action === 'cadastro';

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    if (isRegister) {
      navigate(role === 'Professor' ? '/cadastro/professor' : '/cadastro/aluno');
    } else {
      navigate(getLoginRouteForRole(role));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between items-center px-4 py-8 sm:py-12">
      <header className="w-full max-w-5xl flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/bem-vindo')}
          className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar</span>
        </button>
        <Logo size="sm" />
        <div className="w-16" aria-hidden="true" />
      </header>

      <main className="w-full max-w-4xl my-6">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Selecione seu perfil
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            {isRegister
              ? 'Escolha como deseja criar sua conta no SGE-IFCE'
              : 'Como você deseja acessar o Sistema de Gestão de Eventos?'}
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-5 sm:gap-6 ${
            isRegister ? 'sm:grid-cols-2 max-w-2xl mx-auto' : 'md:grid-cols-3'
          }`}
        >
          <RoleSelectionCard
            role="Aluno"
            title="Aluno"
            description="Participe de eventos, faça inscrições e acesse seus certificados."
            buttonLabel={isRegister ? 'Cadastrar como aluno' : 'Acessar como aluno'}
            icon={<GraduationCap className="w-10 h-10 text-[#006A38]" />}
            onClick={() => handleSelectRole('Aluno')}
          />

          <RoleSelectionCard
            role="Professor"
            title="Professor"
            description="Crie e gerencie eventos, confirme presenças e emita certificados."
            buttonLabel={isRegister ? 'Cadastrar como professor' : 'Acessar como professor'}
            icon={<BookOpen className="w-10 h-10 text-[#006A38]" />}
            onClick={() => handleSelectRole('Professor')}
          />

          {!isRegister && (
            <RoleSelectionCard
              role="Administrador"
              title="Administrador"
              description="Supervisione usuários, eventos, certificados e auditoria da plataforma."
              buttonLabel="Acessar como admin"
              icon={<Shield className="w-10 h-10 text-[#1E3A5F]" />}
              onClick={() => handleSelectRole('Administrador')}
            />
          )}
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500 max-w-md">
        Ambiente seguro e autenticado pelo Instituto Federal do Ceará.
      </footer>
    </div>
  );
};

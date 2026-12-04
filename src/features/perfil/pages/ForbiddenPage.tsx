import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { getDefaultRouteForRole } from '../../../shared/config/roles';
import { Card } from '../../../shared/ui/Card';
import { useAuth } from '../../auth/context/AuthContext';

export const ForbiddenPage: React.FC = () => {
  const { role, isAuthenticated } = useAuth();
  const backPath = isAuthenticated ? getDefaultRouteForRole(role) : '/bem-vindo';

  return (
    <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#EFC8C3] text-[#A62B26] flex items-center justify-center">
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#A62B26]">Erro 403</p>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Acesso não autorizado</h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            O seu perfil atual não possui permissão para acessar esta área do SGE-IFCE.
          </p>
        </div>
        <Link
          to={backPath}
          className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#006A38] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#004D26] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar ao meu painel
        </Link>
      </Card>
    </main>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { getDefaultRouteForRole } from '../../../shared/config/roles';
import { Card } from '../../../shared/ui/Card';
import { useAuth } from '../../auth/context/AuthContext';

export const NotFoundPage: React.FC = () => {
  const { role, isAuthenticated } = useAuth();
  const backPath = isAuthenticated ? getDefaultRouteForRole(role) : '/bem-vindo';

  return (
    <main className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 text-gray-500 flex items-center justify-center">
          <FileQuestion className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-gray-500">Erro 404</p>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Página não encontrada</h1>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            O endereço acessado não existe ou foi movido dentro do sistema.
          </p>
        </div>
        <Link
          to={backPath}
          className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#006A38] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#004D26] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Voltar para o início
        </Link>
      </Card>
    </main>
  );
};

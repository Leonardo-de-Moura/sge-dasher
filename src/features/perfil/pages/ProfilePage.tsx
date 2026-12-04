import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Building2, LogOut, Mail, Shield, UserCheck } from 'lucide-react';
import { getLoginRouteForRole, ROLE_LABELS } from '../../../shared/config/roles';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { Card } from '../../../shared/ui/Card';
import { getInitials } from '../../../shared/utils/formatters';
import { useAuth } from '../../auth/context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const currentRole = role || 'Aluno';
  const roleLabel = ROLE_LABELS[currentRole];

  const handleLogout = async () => {
    const target = getLoginRouteForRole(currentRole);
    await logout();
    navigate(target, { replace: true });
  };

  return (
    <DashboardLayout
      title="Meu Perfil"
      subtitle="Informações institucionais da sua conta no SGE-IFCE"
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <div
            className={`w-20 h-20 rounded-3xl text-white flex items-center justify-center text-2xl font-extrabold flex-shrink-0 ${
              currentRole === 'Administrador' ? 'bg-[#1E3A5F]' : 'bg-[#006A38]'
            }`}
            aria-hidden="true"
          >
            {getInitials(user?.name)}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-bold text-gray-900">{user?.name || 'Usuário'}</h2>
              <Badge variant={currentRole === 'Administrador' ? 'admin' : 'success'}>
                {roleLabel}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 flex items-center justify-center sm:justify-start gap-1.5">
              <Mail className="w-4 h-4 text-gray-400" aria-hidden="true" />
              <span className="truncate">{user?.email || '---'}</span>
            </p>
          </div>
        </Card>

        <Card className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
            <span className="text-[11px] font-bold uppercase text-gray-400 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {currentRole === 'Aluno' ? 'Matrícula' : 'Registro SIAPE / Funcional'}
            </span>
            <p className="text-sm font-bold text-gray-900 font-mono">
              {user?.matricula || user?.siape || 'Não informado'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
            <span className="text-[11px] font-bold uppercase text-gray-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              Unidade Acadêmica
            </span>
            <p className="text-sm font-bold text-gray-900">IFCE — Campus Cedro</p>
          </div>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
            <span className="text-[11px] font-bold uppercase text-gray-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              Nível de Acesso
            </span>
            <p className="text-sm font-bold text-gray-900">{currentRole}</p>
          </div>

          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-1">
            <span className="text-[11px] font-bold uppercase text-gray-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              Situação da Conta
            </span>
            <p className="text-sm font-bold text-[#006A38]">
              {user?.isActive === false ? 'Inativa' : 'Ativa e verificada'}
            </p>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button variant="danger" leftIcon={<LogOut className="w-4 h-4" />} onClick={handleLogout}>
            Encerrar sessão
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

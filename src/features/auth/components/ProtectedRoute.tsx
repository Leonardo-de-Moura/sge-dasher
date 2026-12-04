import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { getLoginRouteForRole, hasMinRole } from '../../../shared/config/roles';
import type { UserRole } from '../../../shared/types/common';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute: React.FC<{ loginRoleHint?: UserRole }> = ({ loginRoleHint }) => {
  const { isAuthenticated, isLoading, selectedRole } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3 text-sm text-gray-600">
        <Loader2 className="w-7 h-7 animate-spin text-[#006A38]" />
        <span>Verificando sua sessão...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    const returnTo = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={getLoginRouteForRole(loginRoleHint || selectedRole)}
        state={{ returnTo }}
        replace
      />
    );
  }

  return <Outlet />;
};

export const RoleRoute: React.FC<{ minRole: UserRole }> = ({ minRole }) => {
  const { role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3 text-sm text-gray-600">
        <Loader2 className="w-7 h-7 animate-spin text-[#006A38]" />
        <span>Validando permissões...</span>
      </div>
    );
  }

  if (!hasMinRole(role, minRole)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, LogOut, Shield, X } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import {
  getLoginRouteForRole,
  getNavItemsForRole,
  ROLE_LABELS,
} from '../config/roles';
import { Badge } from '../ui/Badge';
import { IfceBadge } from '../ui/IfceBadge';
import { Logo } from '../ui/Logo';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const targetLogin = getLoginRouteForRole(role);
    await logout();
    navigate(targetLogin, { replace: true });
    onClose?.();
  };

  const navItems = getNavItemsForRole(role);

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-4 sm:p-5">
      <div>
        <div className="flex items-center justify-between pb-5 border-b border-gray-100">
          <Logo size="sm" showSubtitle />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl text-gray-500 hover:bg-gray-100 flex items-center justify-center cursor-pointer"
              aria-label="Fechar menu de navegação"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between px-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Perfil ativo
          </span>
          <Badge variant={role === 'Administrador' ? 'admin' : 'success'}>
            {ROLE_LABELS[role || 'Aluno']}
          </Badge>
        </div>

        <nav className="mt-4 space-y-1" aria-label="Menu principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? role === 'Administrador'
                        ? 'bg-[#DCE8F8] text-[#1E3A5F] font-semibold'
                        : 'bg-[#C9EEB4] text-[#004D26] font-semibold'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 stroke-[2.2] flex-shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {role === 'Administrador' && (
          <div className="mt-6 pt-4 border-t border-gray-100 space-y-1">
            <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Supervisão de Portais
            </p>
            <NavLink
              to="/admin/inicio"
              onClick={onClose}
              className={({ isActive }) =>
                `min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive ? 'bg-[#1E3A5F] text-white' : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              <span>Portal Administrador</span>
            </NavLink>
            <NavLink
              to="/professor/inicio"
              onClick={onClose}
              className={({ isActive }) =>
                `min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive ? 'bg-[#C9EEB4] text-[#004D26]' : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Visão Docente</span>
            </NavLink>
            <NavLink
              to="/aluno/inicio"
              onClick={onClose}
              className={({ isActive }) =>
                `min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isActive ? 'bg-[#C9EEB4] text-[#004D26]' : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Visão Discente</span>
            </NavLink>
          </div>
        )}
      </div>

      <div className="pt-5 border-t border-gray-100 space-y-2">
        <IfceBadge campusName="Campus Cedro" />
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#A62B26] hover:bg-red-50 transition-colors text-left cursor-pointer"
        >
          <LogOut className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          <span>Sair da conta</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex flex-col w-64 border-r border-gray-200 bg-white min-h-screen sticky top-0 flex-shrink-0 z-30">
        {sidebarContent}
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <div
        role="dialog"
        aria-modal={isOpen}
        aria-label="Menu de navegação móvel"
        className={`fixed top-0 bottom-0 left-0 w-72 max-w-[85vw] bg-white z-50 lg:hidden shadow-2xl transition-transform duration-200 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        {sidebarContent}
      </div>
    </>
  );
};

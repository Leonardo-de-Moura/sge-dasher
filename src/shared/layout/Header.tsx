import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, MonitorCog, Moon, Shield, Sun, UserCircle } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import {
  getLoginRouteForRole,
  getProfileRouteForRole,
  ROLE_LABELS,
  ROLE_SUBTITLES,
} from '../config/roles';
import { Badge } from '../ui/Badge';
import { getInitials } from '../utils/formatters';
import { useTheme } from '../theme/ThemeContext';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu, title, subtitle }) => {
  const { user, role, logout } = useAuth();
  const { preference, resolvedTheme, setPreference } = useTheme();
  const navigate = useNavigate();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notificationRef.current && !notificationRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setShowDropdown(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowDropdown(false);
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const displayName = user?.name || 'Usuário';
  const initials = getInitials(user?.name);
  const roleLabel = ROLE_LABELS[role || 'Aluno'];
  const defaultSubtitle = ROLE_SUBTITLES[role || 'Aluno'];

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-100 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden min-w-[44px] min-h-[44px] rounded-xl text-gray-700 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Abrir menu de navegação"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="min-w-0">
          <h1 className="text-lg sm:text-2xl font-bold text-gray-900 tracking-tight truncate">
            {title || `Olá, ${displayName}!`}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 hidden sm:block truncate">
            {subtitle || defaultSubtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <button
          type="button"
          onClick={() => setPreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
          aria-label={resolvedTheme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
          aria-pressed={resolvedTheme === 'dark'}
          title={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          className="min-w-[44px] min-h-[44px] rounded-xl text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Moon className="w-5 h-5" aria-hidden="true" />
          )}
        </button>

        <div ref={notificationRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowDropdown(false);
            }}
            aria-expanded={showNotifications}
            aria-haspopup="true"
            aria-label="Notificações do sistema"
            className="min-w-[44px] min-h-[44px] rounded-xl text-gray-600 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" />
          </button>

          {showNotifications && (
            <div
              role="region"
              aria-label="Avisos recentes"
              className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-30 text-left space-y-2"
            >
              <p className="text-xs font-bold text-gray-800">Avisos SGE-IFCE</p>
              <p className="text-xs text-gray-600 leading-relaxed">
                Sessão autenticada como <strong>{roleLabel}</strong> no Campus Cedro.
              </p>
            </div>
          )}
        </div>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setShowDropdown((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-expanded={showDropdown}
            aria-haspopup="menu"
            aria-label="Menu da conta"
            className="min-h-[44px] flex items-center gap-2 pl-2 pr-2 py-1 rounded-xl hover:bg-gray-50 border border-gray-200 transition-colors cursor-pointer"
          >
            <div
              className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                role === 'Administrador' ? 'bg-[#1E3A5F]' : 'bg-[#006A38]'
              }`}
              aria-hidden="true"
            >
              {initials}
            </div>

            <div className="hidden sm:flex flex-col text-left leading-tight max-w-[140px]">
              <span className="text-xs font-semibold text-gray-800 truncate">{displayName}</span>
              <span className="text-[10px] text-gray-500 font-medium">{roleLabel}</span>
            </div>

            <ChevronDown className="w-4 h-4 text-gray-400" aria-hidden="true" />
          </button>

          {showDropdown && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-30 text-left"
            >
              <div className="px-4 py-2.5 border-b border-gray-100 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-gray-800 truncate">{displayName}</p>
                  <Badge variant={role === 'Administrador' ? 'admin' : 'success'}>
                    {roleLabel}
                  </Badge>
                </div>
                <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
              </div>

              <div className="px-3 py-2 border-b border-gray-100">
                <p className="px-1 pb-2 text-[10px] font-bold uppercase tracking-wide text-gray-500">Tema da interface</p>
                <div className="grid grid-cols-3 gap-1" role="radiogroup" aria-label="Tema da interface">
                  {([
                    ['light', 'Claro', Sun],
                    ['dark', 'Escuro', Moon],
                    ['system', 'Sistema', MonitorCog],
                  ] as const).map(([value, label, Icon]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={preference === value}
                      onClick={() => setPreference(value)}
                      className={`min-h-[44px] rounded-xl px-1 py-2 flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer ${preference === value ? 'bg-[#C9EEB4] text-[#004D26]' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                <span className="sr-only">Tema ativo: {resolvedTheme}</span>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    navigate(getProfileRouteForRole(role));
                    setShowDropdown(false);
                  }}
                  className="w-full min-h-[44px] flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer text-left"
                >
                  <UserCircle className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  <span>Meu Perfil</span>
                </button>

                {role === 'Administrador' && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate('/admin/inicio');
                      setShowDropdown(false);
                    }}
                    className="w-full min-h-[44px] flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-blue-50 transition-colors cursor-pointer text-left"
                  >
                    <Shield className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />
                    <span>Painel Administrador</span>
                  </button>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={async () => {
                    const target = getLoginRouteForRole(role);
                    await logout();
                    navigate(target, { replace: true });
                    setShowDropdown(false);
                  }}
                  className="w-full min-h-[44px] flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#A62B26] hover:bg-red-50 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-[#A62B26]" aria-hidden="true" />
                  <span>Sair da Conta</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

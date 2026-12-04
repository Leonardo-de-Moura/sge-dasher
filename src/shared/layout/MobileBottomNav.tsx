import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../features/auth/context/AuthContext';
import { getNavItemsForRole } from '../config/roles';

export const MobileBottomNav: React.FC = () => {
  const { role } = useAuth();
  const items = getNavItemsForRole(role).filter((item) => item.mobilePriority).slice(0, 5);

  return (
    <nav
      aria-label="Navegação rápida móvel"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-1 py-1 flex items-center justify-around shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `min-w-[56px] min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-semibold transition-colors ${
                isActive
                  ? role === 'Administrador'
                    ? 'text-[#1E3A5F] bg-[#DCE8F8]/60'
                    : 'text-[#006A38] bg-[#C9EEB4]/50'
                  : 'text-gray-500 hover:text-gray-900'
              }`
            }
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span className="truncate max-w-[64px]">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

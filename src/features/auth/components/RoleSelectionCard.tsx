import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { UserRole } from '../../../shared/types/common';

interface RoleSelectionCardProps {
  role: UserRole;
  title: string;
  description: string;
  buttonLabel: string;
  icon: React.ReactNode;
  onClick: () => void;
}

export const RoleSelectionCard: React.FC<RoleSelectionCardProps> = ({
  role,
  title,
  description,
  buttonLabel,
  icon,
  onClick,
}) => {
  const isAdmin = role === 'Administrador';

  return (
    <article
      className={`flex flex-col items-center text-center p-6 sm:p-7 bg-white rounded-2xl border border-gray-200 transition-all duration-200 group ${
        isAdmin
          ? 'hover:border-[#1E3A5F] hover:shadow-lg'
          : 'hover:border-[#006A38] hover:shadow-lg'
      }`}
    >
      <div
        className={`w-18 h-18 rounded-full flex items-center justify-center mb-4 group-hover:scale-105 transition-transform ${
          isAdmin ? 'bg-[#DCE8F8] text-[#1E3A5F]' : 'bg-[#C9EEB4]/40 text-[#006A38]'
        }`}
        aria-hidden="true"
      >
        {icon}
      </div>

      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed flex-1">
        {description}
      </p>

      <button
        type="button"
        onClick={onClick}
        className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs cursor-pointer ${
          isAdmin
            ? 'bg-[#1E3A5F] hover:bg-[#152A45]'
            : 'bg-[#006A38] hover:bg-[#004D26] active:bg-[#00381B]'
        }`}
      >
        <span>{buttonLabel}</span>
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </article>
  );
};

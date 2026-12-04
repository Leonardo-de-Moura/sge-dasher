import React from 'react';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'neutral' | 'admin' | 'outline';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: 'bg-[#C9EEB4] text-[#004D26]',
  danger: 'bg-[#EFC8C3] text-[#A62B26]',
  warning: 'bg-amber-100 text-amber-800',
  neutral: 'bg-gray-100 text-gray-700',
  admin: 'bg-[#DCE8F8] text-[#1E3A5F]',
  outline: 'border border-gray-200 bg-white text-gray-600',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide ${variantClasses[variant]} ${className}`}
  >
    {children}
  </span>
);

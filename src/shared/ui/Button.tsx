import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'admin';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  type = 'button',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer';

  const sizeStyles = {
    sm: 'min-h-[44px] px-3.5 py-2 text-xs gap-1.5',
    md: 'min-h-[44px] px-5 py-2.5 text-sm gap-2',
    lg: 'min-h-[48px] px-6 py-3 text-base gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-[#006A38] text-white hover:bg-[#004D26] active:bg-[#00381B] focus-visible:ring-[#006A38] shadow-xs',
    secondary:
      'bg-[#C9EEB4] text-[#004D26] hover:bg-[#b8e49f] focus-visible:ring-[#006A38]',
    outline:
      'border border-[#DCDCDC] bg-white text-[#1A1A1A] hover:bg-gray-50 focus-visible:ring-[#006A38]',
    ghost:
      'text-gray-700 hover:bg-gray-100 hover:text-black focus-visible:ring-gray-400',
    danger:
      'bg-[#A62B26] text-white hover:bg-[#85221E] focus-visible:ring-[#A62B26]',
    admin:
      'bg-[#1E3A5F] text-white hover:bg-[#152A45] focus-visible:ring-[#1E3A5F] shadow-xs',
  };

  return (
    <button
      type={type}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="flex-shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="flex-shrink-0" aria-hidden="true">{rightIcon}</span>
      )}
    </button>
  );
};

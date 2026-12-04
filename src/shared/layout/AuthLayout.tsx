import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Logo } from '../ui/Logo';

interface AuthLayoutProps {
  children: React.ReactNode;
  showSecurityFooter?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  showSecurityFooter = true,
}) => (
  <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-between items-center px-4 py-6 sm:py-10">
    <header className="w-full max-w-md flex justify-center mb-5">
      <Logo size="md" />
    </header>

    <main className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
      {children}
    </main>

    {showSecurityFooter ? (
      <footer className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500 text-center max-w-md">
        <ShieldCheck className="w-4 h-4 text-[#006A38] flex-shrink-0" aria-hidden="true" />
        <span>
          Ambiente seguro e autenticado. Sistema de Gestão de Eventos do Instituto Federal do Ceará.
        </span>
      </footer>
    ) : (
      <div className="h-4" />
    )}
  </div>
);

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useTheme } from '../theme/ThemeContext';

interface AuthLayoutProps {
  children: React.ReactNode;
  showSecurityFooter?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  showSecurityFooter = true,
}) => {
  const { resolvedTheme, setPreference } = useTheme();

  return (
  <div className="relative min-h-screen bg-[#F8F9FA] flex flex-col justify-between items-center px-4 py-6 sm:py-10">
    <button
      type="button"
      onClick={() => setPreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
      aria-label={resolvedTheme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
      aria-pressed={resolvedTheme === 'dark'}
      title={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
      className="fixed top-4 right-4 z-40 min-w-[44px] min-h-[44px] rounded-xl border border-gray-200 bg-white text-gray-700 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer"
    >
      {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" aria-hidden="true" /> : <Moon className="w-5 h-5" aria-hidden="true" />}
    </button>
    <header className="w-full max-w-md flex justify-center mb-5">
      <Logo size="md" />
    </header>

    <main className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8">
      {children}
    </main>

    {showSecurityFooter ? (
      <footer className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500 text-center max-w-md">
        
        <span>
          Ambiente seguro e autenticado. Sistema de Gestão de Eventos do Instituto Federal do Ceará.
        </span>
      </footer>
    ) : (
      <div className="h-4" />
    )}
  </div>
  );
};

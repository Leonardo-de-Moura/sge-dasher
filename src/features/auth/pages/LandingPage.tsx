import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Calendar, CheckCircle2, LogIn, Moon, ShieldCheck, Sun, UserPlus } from 'lucide-react';
import { Button } from '../../../shared/ui/Button';
import { Logo } from '../../../shared/ui/Logo';
import { useTheme } from '../../../shared/theme/ThemeContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { resolvedTheme, setPreference } = useTheme();

  return (
    <div className="relative min-h-screen bg-[#F8F9FA] flex flex-col justify-between items-center px-4 py-8 sm:py-12">
      <button
        type="button"
        onClick={() => setPreference(resolvedTheme === 'dark' ? 'light' : 'dark')}
        aria-label={resolvedTheme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
        aria-pressed={resolvedTheme === 'dark'}
        title={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
        className="fixed top-4 right-4 z-40 min-w-11 min-h-11 rounded-xl border border-gray-200 bg-white text-gray-700 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer"
      >
        {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" aria-hidden="true" /> : <Moon className="w-5 h-5" aria-hidden="true" />}
      </button>
      <header className="w-full max-w-md flex justify-center">
        <Logo size="md" />
      </header>

      <main className="w-full max-w-md bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Bem-vindo!</h1>
        <p className="text-xs sm:text-sm text-gray-600 mb-8 leading-relaxed">
          Organize, participe e acompanhe os eventos do IFCE de forma simples e prática.
        </p>

        <div className="space-y-3 mb-8">
          <Button
            variant="outline"
            size="lg"
            fullWidth
            leftIcon={<LogIn className="w-4 h-4 text-[#006A38]" />}
            onClick={() => navigate('/definir-funcao?action=login')}
          >
            Entrar
          </Button>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<UserPlus className="w-4 h-4 text-white" />}
            onClick={() => navigate('/definir-funcao?action=cadastro')}
          >
            Cadastrar
          </Button>
        </div>

        <div className="pt-6 border-t border-gray-100">
          
          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="p-2.5 rounded-xl bg-gray-50 flex items-center gap-2 text-gray-700">
              <Calendar className="w-4 h-4 text-[#006A38] flex-shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium">Eventos organizados</span>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50 flex items-center gap-2 text-gray-700">
              <CheckCircle2 className="w-4 h-4 text-[#006A38] flex-shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium">Inscrições simples</span>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50 flex items-center gap-2 text-gray-700">
              <Award className="w-4 h-4 text-[#006A38] flex-shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium">Certificados digitais</span>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50 flex items-center gap-2 text-gray-700">
              <ShieldCheck className="w-4 h-4 text-[#006A38] flex-shrink-0" aria-hidden="true" />
              <span className="text-xs font-medium">Segurança IFCE</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500">
        Instituto Federal do Ceará - Campus Cedro
      </footer>
    </div>
  );
};

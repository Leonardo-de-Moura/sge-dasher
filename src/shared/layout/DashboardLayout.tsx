import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Eye, Shield } from 'lucide-react';
import { useAuth } from '../../features/auth/context/AuthContext';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { Sidebar } from './Sidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  title,
  subtitle,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { role } = useAuth();
  const location = useLocation();

  const isAdminInSupervisionPortal =
    role === 'Administrador' &&
    (location.pathname.startsWith('/professor') || location.pathname.startsWith('/aluno'));

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-row">
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
          title={title}
          subtitle={subtitle}
        />

        {isAdminInSupervisionPortal && (
          <div className="bg-[#DCE8F8] border-b border-blue-200 px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1E3A5F]">
            <div className="flex items-center gap-2 font-semibold">
              <Eye className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>
                Modo Supervisão Administrador — visualizando portal{' '}
                {location.pathname.startsWith('/professor') ? 'Docente' : 'Discente'}
              </span>
            </div>
            <Link
              to="/admin/inicio"
              className="inline-flex items-center gap-1.5 font-bold underline hover:no-underline min-h-[32px]"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              Voltar ao Painel Admin
            </Link>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
};

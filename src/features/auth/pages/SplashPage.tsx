import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays } from 'lucide-react';
import { getDefaultRouteForRole } from '../../../shared/config/roles';
import { useAuth } from '../context/AuthContext';

export const SplashPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, role } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const timeout = window.setTimeout(() => {
      if (isAuthenticated && role) {
        navigate(getDefaultRouteForRole(role), { replace: true });
      } else {
        navigate('/bem-vindo', { replace: true });
      }
    }, 1800);

    return () => window.clearTimeout(timeout);
  }, [isAuthenticated, isLoading, navigate, role]);

  return (
    <main className="splash-screen" aria-label="Sistema de Gestão de Eventos do IFCE">
      <div className="splash-shape splash-shape-top" aria-hidden="true" />
      <div className="splash-shape splash-shape-bottom" aria-hidden="true" />

      <section className="splash-content">
        <div className="splash-mark" aria-hidden="true">
          <CalendarDays className="splash-calendar" strokeWidth={1.7} />
        </div>
        <h1 className="splash-title">
          SGE<span>-</span><strong>IFCE</strong>
        </h1>
        <p className="splash-description">Sistema de Gestão de Eventos do IFCE</p>

        <div className="splash-progress" role="status" aria-live="polite">
          <div className="splash-dots" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span>Preparando seu acesso...</span>
        </div>
      </section>
    </main>
  );
};

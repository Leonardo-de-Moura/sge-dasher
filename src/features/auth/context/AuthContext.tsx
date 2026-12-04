import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { tokenStore } from '../../../shared/api/tokenStore';
import { normalizeRole } from '../../../shared/config/roles';
import type { User, UserRole } from '../../../shared/types/common';
import { useToast } from '../../../shared/ui/Toast';
import { authService } from '../services/authService';
import type { AdminBootstrapRequest } from '../types/auth.types';

interface AuthContextValue {
  user: User | null;
  role: UserRole | null;
  selectedRole: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSelectedRole: (role: UserRole) => void;
  loginWithCredentials: (email: string, password: string, portalRole?: UserRole) => Promise<User>;
  bootstrapAdmin: (payload: AdminBootstrapRequest) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapUser(raw: User): User {
  return {
    ...raw,
    role: normalizeRole(raw.role),
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const toast = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('Aluno');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const handleUnauthorized = () => {
      tokenStore.clear();
      setUser(null);
    };

    const handleForbidden = (event: Event) => {
      const detail = (event as CustomEvent<{ message?: string }>).detail;
      toast.error(detail?.message || 'Acesso negado para o seu perfil.');
    };

    window.addEventListener('sge_unauthorized', handleUnauthorized);
    window.addEventListener('sge_forbidden', handleForbidden);
    return () => {
      window.removeEventListener('sge_unauthorized', handleUnauthorized);
      window.removeEventListener('sge_forbidden', handleForbidden);
    };
  }, [toast]);

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const session = await authService.refresh();
        if (!mounted) return;
        tokenStore.set(session.token);
        const mapped = mapUser(session.user);
        setUser(mapped);
        setSelectedRole(mapped.role);
      } catch {
        if (mounted) {
          tokenStore.clear();
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  const loginWithCredentials = useCallback(
    async (email: string, password: string, portalRole?: UserRole): Promise<User> => {
      const session = await authService.login({ email, password, portalRole });
      tokenStore.set(session.token);
      const mapped = mapUser(session.user);
      setUser(mapped);
      setSelectedRole(mapped.role);
      return mapped;
    },
    []
  );

  const bootstrapAdmin = useCallback(async (payload: AdminBootstrapRequest): Promise<User> => {
    const session = await authService.bootstrapAdmin(payload);
    tokenStore.set(session.token);
    const mapped = mapUser(session.user);
    setUser(mapped);
    setSelectedRole(mapped.role);
    return mapped;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // ignore logout transport error
    } finally {
      tokenStore.clear();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role ?? null,
        selectedRole,
        isAuthenticated: Boolean(user && tokenStore.get()),
        isLoading,
        setSelectedRole,
        loginWithCredentials,
        bootstrapAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider');
  }
  return context;
}

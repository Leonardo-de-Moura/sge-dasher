import type { ComponentType } from 'react';
import {
  Award,
  Calendar,
  CheckSquare,
  ClipboardList,
  FolderKanban,
  HelpCircle,
  Home,
  QrCode,
  ScrollText,
  Shield,
  User as UserIcon,
  Users,
} from 'lucide-react';
import type { User, UserRole } from '../types/common';

export type Permission =
  | 'evento:ver'
  | 'evento:inscrever'
  | 'evento:criar'
  | 'evento:editar'
  | 'evento:cancelar'
  | 'evento:excluir'
  | 'presenca:gerenciar'
  | 'qrcode:gerenciar'
  | 'certificado:emitir'
  | 'certificado:moderar'
  | 'usuario:gerenciar'
  | 'auditoria:ver'
  | 'admin:acessar';

export interface NavItemConfig {
  label: string;
  path: string;
  icon: ComponentType<{ className?: string }>;
  mobilePriority?: boolean;
}

export const ROLE_HIERARCHY: Record<UserRole, number> = {
  Aluno: 1,
  Professor: 2,
  Administrador: 3,
};

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  Aluno: ['evento:ver', 'evento:inscrever'],
  Professor: [
    'evento:ver',
    'evento:inscrever',
    'evento:criar',
    'evento:editar',
    'evento:excluir',
    'presenca:gerenciar',
    'qrcode:gerenciar',
    'certificado:emitir',
  ],
  Administrador: [
    'evento:ver',
    'evento:inscrever',
    'evento:criar',
    'evento:editar',
    'evento:cancelar',
    'evento:excluir',
    'presenca:gerenciar',
    'qrcode:gerenciar',
    'certificado:emitir',
    'certificado:moderar',
    'usuario:gerenciar',
    'auditoria:ver',
    'admin:acessar',
  ],
};

export const ROLE_LABELS: Record<UserRole, string> = {
  Aluno: 'Discente',
  Professor: 'Docente',
  Administrador: 'Administrador',
};

export const ROLE_SUBTITLES: Record<UserRole, string> = {
  Aluno: 'Consulte eventos, inscrições e seus certificados acadêmicos',
  Professor: 'Gerencie eventos, frequências e emissão de certificados',
  Administrador: 'Supervisão integral de usuários, eventos e certificados do campus',
};

export const ROLE_DEFAULT_ROUTES: Record<UserRole, string> = {
  Aluno: '/aluno/inicio',
  Professor: '/professor/inicio',
  Administrador: '/admin/inicio',
};

export const ROLE_LOGIN_ROUTES: Record<UserRole, string> = {
  Aluno: '/login/aluno',
  Professor: '/login/professor',
  Administrador: '/login/admin',
};

export const ROLE_PROFILE_ROUTES: Record<UserRole, string> = {
  Aluno: '/aluno/perfil',
  Professor: '/professor/perfil',
  Administrador: '/admin/perfil',
};

export const ROLE_NAV_ITEMS: Record<UserRole, NavItemConfig[]> = {
  Aluno: [
    { label: 'Início', path: '/aluno/inicio', icon: Home, mobilePriority: true },
    { label: 'Eventos', path: '/aluno/eventos', icon: Calendar, mobilePriority: true },
    { label: 'Inscrições', path: '/aluno/inscricoes', icon: ClipboardList, mobilePriority: true },
    { label: 'Certificados', path: '/aluno/certificados', icon: Award, mobilePriority: true },
    { label: 'Perfil', path: '/aluno/perfil', icon: UserIcon, mobilePriority: true },
    { label: 'Ajuda', path: '/aluno/ajuda', icon: HelpCircle },
  ],
  Professor: [
    { label: 'Início', path: '/professor/inicio', icon: Home, mobilePriority: true },
    { label: 'Inscrever-se em eventos', path: '/professor/eventos-disponiveis', icon: Calendar, mobilePriority: true },
    { label: 'Gerenciar', path: '/professor/gerenciar', icon: FolderKanban, mobilePriority: true },
    { label: 'Presenças', path: '/professor/presencas', icon: CheckSquare, mobilePriority: true },
    { label: 'QR Code', path: '/professor/qrcode', icon: QrCode },
    { label: 'Certificados', path: '/professor/certificados', icon: Award, mobilePriority: true },
    { label: 'Perfil', path: '/professor/perfil', icon: UserIcon, mobilePriority: true },
    { label: 'Ajuda', path: '/professor/ajuda', icon: HelpCircle },
  ],
  Administrador: [
    { label: 'Visão Geral', path: '/admin/inicio', icon: Shield, mobilePriority: true },
    { label: 'Usuários', path: '/admin/usuarios', icon: Users, mobilePriority: true },
    { label: 'Eventos', path: '/admin/eventos', icon: Calendar, mobilePriority: true },
    { label: 'Certificados', path: '/admin/certificados', icon: Award, mobilePriority: true },
    { label: 'Auditoria', path: '/admin/auditoria', icon: ScrollText },
    { label: 'Perfil', path: '/admin/perfil', icon: UserIcon, mobilePriority: true },
    { label: 'Ajuda', path: '/admin/ajuda', icon: HelpCircle },
  ],
};

export function normalizeRole(rawRole?: string | null): UserRole {
  const lower = (rawRole ?? '').trim().toLowerCase();
  if (lower === 'administrador' || lower === 'admin') return 'Administrador';
  if (lower === 'professor' || lower === 'docente') return 'Professor';
  return 'Aluno';
}

export function hasMinRole(userRole: UserRole | null | undefined, minRole: UserRole): boolean {
  if (!userRole) return false;
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[minRole];
}

export function can(
  user: Pick<User, 'id' | 'role'> | null | undefined,
  permission: Permission,
  resource?: { ownerId?: string }
): boolean {
  if (!user) return false;
  const permissions = ROLE_PERMISSIONS[user.role];
  if (!permissions.includes(permission)) return false;

  if (
    resource?.ownerId &&
    user.role === 'Professor' &&
    (permission === 'evento:editar' || permission === 'evento:excluir')
  ) {
    return resource.ownerId === user.id || user.role === 'Professor';
  }

  return true;
}

export function getNavItemsForRole(role: UserRole | null | undefined): NavItemConfig[] {
  return ROLE_NAV_ITEMS[role ?? 'Aluno'];
}

export function getDefaultRouteForRole(role: UserRole | null | undefined): string {
  return ROLE_DEFAULT_ROUTES[role ?? 'Aluno'];
}

export function getLoginRouteForRole(role: UserRole | null | undefined): string {
  return ROLE_LOGIN_ROUTES[role ?? 'Aluno'];
}

export function getProfileRouteForRole(role: UserRole | null | undefined): string {
  return ROLE_PROFILE_ROUTES[role ?? 'Aluno'];
}

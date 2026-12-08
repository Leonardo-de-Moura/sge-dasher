import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { ROLE_LABELS } from '../../../shared/config/roles';
import { DashboardLayout } from '../../../shared/layout/DashboardLayout';
import type { UserRole } from '../../../shared/types/common';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { EmptyState } from '../../../shared/ui/EmptyState';
import { Input } from '../../../shared/ui/Input';
import { Select } from '../../../shared/ui/Select';
import { TableSkeleton } from '../../../shared/ui/Skeleton';
import { Table, type TableColumn } from '../../../shared/ui/Table';
import { useToast } from '../../../shared/ui/Toast';
import { useAuth } from '../../auth/context/AuthContext';
import { UserDetailModal } from '../components/UserDetailModal';
import { useAdminUsers } from '../hooks/useAdminUsers';
import { adminService } from '../services/adminService';
import type { AdminUserSummary } from '../types/admin.types';

export const AdminUsersPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const toast = useToast();
  const {
    users,
    total,
    filter,
    isLoading,
    error,
    reload,
    setSearch,
    setRoleFilter,
    setStatusFilter,
    setPage,
  } = useAdminUsers();

  const [selectedUser, setSelectedUser] = useState<AdminUserSummary | null>(null);

  const pageSize = filter.pageSize || 8;
  const currentPage = filter.page || 1;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handleOpenDetails = async (item: AdminUserSummary) => {
    try {
      const fresh = await adminService.getUserById(item.id);
      setSelectedUser(fresh);
    } catch {
      setSelectedUser(item);
    }
  };

  const handleChangeRole = async (userId: string, role: UserRole) => {
    try {
      await adminService.updateUserRole(userId, role);
      toast.success('Perfil atualizado com sucesso!');
      await reload();
      const updated = await adminService.getUserById(userId);
      setSelectedUser(updated);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível alterar o perfil.');
    }
  };

  const handleToggleStatus = async (userId: string, nextActive: boolean) => {
    try {
      await adminService.updateUserStatus(userId, nextActive);
      toast.success(nextActive ? 'Conta reativada com sucesso!' : 'Conta desativada com sucesso.');
      await reload();
      const updated = await adminService.getUserById(userId);
      setSelectedUser(updated);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Não foi possível alterar o status da conta.');
    }
  };

  const handleSendConfirmationEmail = async (userId: string) => {
    try {
      const res = await adminService.sendConfirmationEmail(userId);
      toast.success(`Confirmação enviada para ${res.sentTo}.`);
    } catch (err: unknown) {
      toast.error((err as Error).message || 'Falha ao enviar confirmação de e-mail.');
    }
  };

  const columns: TableColumn<AdminUserSummary>[] = [
    {
      key: 'name',
      header: 'Usuário',
      render: (item) => (
        <div>
          <p className="font-bold text-gray-900">
            {item.name}
            {currentAdmin?.id === item.id && (
              <span className="ml-2 text-[10px] font-bold text-[#1E3A5F]">(Você)</span>
            )}
          </p>
          <p className="text-[11px] text-gray-500">{item.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Perfil',
      render: (item) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={item.role === 'Administrador' ? 'admin' : 'success'}>
            {ROLE_LABELS[item.role]}
          </Badge>
          {item.isRootAdministrator && <Badge variant="admin">Raiz protegido</Badge>}
        </div>
      ),
    },
    {
      key: 'doc',
      header: 'Registro',
      render: (item) => (
        <span className="font-mono text-xs text-gray-600">
          {item.matricula || item.siape || '---'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <Badge variant={item.isActive === false ? 'danger' : 'success'}>
          {item.isActive === false ? 'Inativo' : 'Ativo'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Gerenciar',
      align: 'right',
      render: (item) => (
        <Button
          variant="outline"
          size="sm"
          leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
          onClick={() => handleOpenDetails(item)}
        >
          Detalhes
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Gestão de Usuários"
      subtitle="Pesquise contas, altere papéis, ative ou desative acessos com proteção contra auto-bloqueio"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-3xl border border-gray-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-6">
            <Input
              label="Buscar usuário"
              placeholder="Nome, e-mail, matrícula ou SIAPE..."
              value={filter.search || ''}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Perfil"
              value={filter.role || 'Todos'}
              onChange={(e) => setRoleFilter(e.target.value as 'Todos' | UserRole)}
              options={[
                { value: 'Todos', label: 'Todos os perfis' },
                { value: 'Aluno', label: 'Discente' },
                { value: 'Professor', label: 'Docente' },
                { value: 'Administrador', label: 'Administrador' },
              ]}
            />
          </div>
          <div className="md:col-span-3">
            <Select
              label="Status"
              value={filter.status || 'Todos'}
              onChange={(e) => setStatusFilter(e.target.value as 'Todos' | 'Ativo' | 'Inativo')}
              options={[
                { value: 'Todos', label: 'Todos os status' },
                { value: 'Ativo', label: 'Somente ativos' },
                { value: 'Inativo', label: 'Somente inativos' },
              ]}
            />
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : error ? (
          <EmptyState
            title="Erro ao listar usuários"
            description={error}
            actionLabel="Tentar novamente"
            onAction={() => void reload()}
          />
        ) : (
          <>
            <Table
              data={users}
              columns={columns}
              keyExtractor={(u) => u.id}
              ariaLabel="Tabela de usuários do sistema"
              emptyState={
                <EmptyState
                  title="Nenhum usuário encontrado"
                  description="Tente ajustar os filtros de busca, perfil ou status."
                />
              }
            />

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-gray-200 px-4 py-3 text-xs text-gray-600">
              <span>
                Total: <strong>{total}</strong> usuário(s) · Página {currentPage} de {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  leftIcon={<ChevronLeft className="w-4 h-4" />}
                  onClick={() => setPage(currentPage - 1)}
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                  onClick={() => setPage(currentPage + 1)}
                >
                  Próxima
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <UserDetailModal
        user={selectedUser}
        currentAdminId={currentAdmin?.id}
        onClose={() => setSelectedUser(null)}
        onChangeRole={handleChangeRole}
        onToggleStatus={handleToggleStatus}
        onSendConfirmationEmail={handleSendConfirmationEmail}
      />
    </DashboardLayout>
  );
};

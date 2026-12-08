import React, { useEffect, useState } from 'react';
import { Award, CalendarCheck, Mail, Power, ShieldAlert, UserCheck } from 'lucide-react';
import { ROLE_LABELS } from '../../../shared/config/roles';
import type { UserRole } from '../../../shared/types/common';
import { Badge } from '../../../shared/ui/Badge';
import { Button } from '../../../shared/ui/Button';
import { ConfirmModal, Modal } from '../../../shared/ui/Modal';
import { Select } from '../../../shared/ui/Select';
import { formatDateTimePtBr } from '../../../shared/utils/formatters';
import type { AdminUserSummary } from '../types/admin.types';

interface UserDetailModalProps {
  user: AdminUserSummary | null;
  currentAdminId?: string;
  onClose: () => void;
  onChangeRole: (userId: string, role: UserRole) => Promise<void>;
  onToggleStatus: (userId: string, nextActive: boolean) => Promise<void>;
  onSendConfirmationEmail: (userId: string) => Promise<void>;
}

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'Aluno', label: 'Discente (Aluno)' },
  { value: 'Professor', label: 'Docente (Professor)' },
  { value: 'Administrador', label: 'Administrador' },
];

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
  currentAdminId,
  onClose,
  onChangeRole,
  onToggleStatus,
  onSendConfirmationEmail,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('Aluno');
  const [confirmAction, setConfirmAction] = useState<'role' | 'status' | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setSelectedRole(user.role);
      setConfirmAction(null);
    }
  }, [user]);

  if (!user) return null;

  const isSelf = currentAdminId === user.id;
  const isActive = user.isActive !== false;
  const roleChanged = selectedRole !== user.role;
  const preventsSelfDemote = isSelf && selectedRole !== 'Administrador';
  const isRoot = user.isRootAdministrator === true;

  const handleConfirmRole = async () => {
    try {
      setIsBusy(true);
      await onChangeRole(user.id, selectedRole);
      setConfirmAction(null);
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmStatus = async () => {
    try {
      setIsBusy(true);
      await onToggleStatus(user.id, !isActive);
      setConfirmAction(null);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSendConfirmationEmail = async () => {
    try {
      setIsBusy(true);
      await onSendConfirmationEmail(user.id);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={Boolean(user)}
        onClose={onClose}
        title="Detalhes da Conta"
        description={user.email}
      >
        <div className="space-y-5 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-gray-50 border border-gray-100">
            <div>
              <h3 className="text-base font-bold text-gray-900">{user.name}</h3>
              <p className="text-xs text-gray-500">
                {user.matricula
                  ? `Matrícula: ${user.matricula}`
                  : user.siape
                  ? `SIAPE: ${user.siape}`
                  : 'Registro institucional padrão'}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge variant={user.role === 'Administrador' ? 'admin' : 'success'}>
                {ROLE_LABELS[user.role]}
              </Badge>
              {isRoot && <Badge variant="admin">Administrador raiz</Badge>}
              <Badge variant={isActive ? 'success' : 'danger'}>
                {isActive ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-white border border-gray-200 flex items-center gap-2.5">
              <CalendarCheck className="w-4 h-4 text-[#006A38]" aria-hidden="true" />
              <div>
                <span className="text-gray-500 block">Inscrições</span>
                <strong className="text-sm text-gray-900">{user.registrationsCount ?? 0}</strong>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white border border-gray-200 flex items-center gap-2.5">
              <Award className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <div>
                <span className="text-gray-500 block">Certificados</span>
                <strong className="text-sm text-gray-900">{user.certificatesCount ?? 0}</strong>
              </div>
            </div>
          </div>

          <div className="text-xs text-gray-500">
            Cadastrado em: <strong className="text-gray-700">{formatDateTimePtBr(user.createdAt)}</strong>
          </div>

          {(isSelf || isRoot) && (
            <div className="p-3 rounded-2xl bg-[#DCE8F8] text-[#1E3A5F] text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isRoot ? 'Esta conta é o administrador raiz protegido do sistema. Seu perfil e acesso não podem ser removidos.' : 'Esta é a sua própria conta de Administrador. Por segurança, o sistema impede remover seu próprio papel administrativo ou desativar seu acesso.'}
              </span>
            </div>
          )}

          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <Select
              label="Alterar perfil de acesso"
              value={selectedRole}
              disabled={isSelf || isRoot}
              onChange={(e) => setSelectedRole(e.target.value as UserRole)}
              options={ROLE_OPTIONS}
            />
            <Button
              variant="admin"
              size="sm"
              fullWidth
              disabled={isRoot || !roleChanged || preventsSelfDemote || isBusy}
              leftIcon={<UserCheck className="w-4 h-4" />}
              onClick={() => setConfirmAction('role')}
            >
              Aplicar novo perfil
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-gray-100">
            <Button
              variant="outline"
              size="sm"
              fullWidth
              disabled={isBusy}
              leftIcon={<Mail className="w-4 h-4" />}
              onClick={handleSendConfirmationEmail}
            >
              Reenviar confirmação
            </Button>
            <Button
              variant={isActive ? 'danger' : 'primary'}
              size="sm"
              fullWidth
              disabled={isSelf || isRoot || isBusy}
              leftIcon={<Power className="w-4 h-4" />}
              onClick={() => setConfirmAction('status')}
            >
              {isActive ? 'Desativar conta' : 'Reativar conta'}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirmAction === 'role'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmRole}
        title="Confirmar alteração de perfil"
        message={`Alterar o perfil de "${user.name}" de ${user.role} para ${selectedRole}?`}
        confirmLabel="Alterar perfil"
        variant="admin"
        isLoading={isBusy}
      />

      <ConfirmModal
        isOpen={confirmAction === 'status'}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmStatus}
        title={isActive ? 'Desativar conta' : 'Reativar conta'}
        message={
          isActive
            ? `Deseja desativar o acesso de "${user.name}"? O usuário não poderá entrar enquanto estiver inativo.`
            : `Deseja reativar a conta de "${user.name}"?`
        }
        confirmLabel={isActive ? 'Desativar' : 'Reativar'}
        variant={isActive ? 'danger' : 'primary'}
        isLoading={isBusy}
      />
    </>
  );
};

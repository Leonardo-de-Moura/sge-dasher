import React from 'react';
import type { UserRole } from '../../../shared/types/common';
import { Card } from '../../../shared/ui/Card';
import type { AdminMetrics } from '../types/admin.types';

const ROLE_BARS: Array<{
  role: UserRole;
  label: string;
  barColor: string;
  badgeColor: string;
}> = [
  { role: 'Aluno', label: 'Discentes', barColor: 'bg-[#006A38]', badgeColor: 'text-[#006A38]' },
  { role: 'Professor', label: 'Docentes', barColor: 'bg-[#0D9488]', badgeColor: 'text-teal-700' },
  {
    role: 'Administrador',
    label: 'Administradores',
    barColor: 'bg-[#1E3A5F]',
    badgeColor: 'text-[#1E3A5F]',
  },
];

export const RoleDistributionChart: React.FC<{ metrics: AdminMetrics }> = ({ metrics }) => {
  const total = Math.max(1, metrics.totalUsers);

  return (
    <Card className="space-y-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-gray-900">Distribuição por Perfil</h2>
          <p className="text-xs text-gray-500">Contas cadastradas na plataforma SGE-IFCE</p>
        </div>
        <span className="text-xs font-bold text-gray-600">{metrics.totalUsers} usuários</span>
      </div>

      <div className="space-y-3.5" role="region" aria-label="Gráfico de distribuição de papéis">
        {ROLE_BARS.map((item) => {
          const count = metrics.usersByRole[item.role] || 0;
          const pct = Math.round((count / total) * 100);
          return (
            <div key={item.role} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className={`font-bold ${item.badgeColor}`}>{item.label}</span>
                <span className="font-semibold text-gray-700">
                  {count} ({pct}%)
                </span>
              </div>
              <div
                className="w-full h-3 rounded-full bg-gray-100 overflow-hidden"
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${item.label}: ${pct}%`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${item.barColor}`}
                  style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-3 border-t border-gray-100 grid grid-cols-2 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
          <span className="text-gray-500 block">Contas ativas</span>
          <strong className="text-base text-[#006A38]">{metrics.activeUsers}</strong>
        </div>
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100">
          <span className="text-gray-500 block">Contas inativas</span>
          <strong className="text-base text-[#A62B26]">{metrics.inactiveUsers}</strong>
        </div>
      </div>
    </Card>
  );
};

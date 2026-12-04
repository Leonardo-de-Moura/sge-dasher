import React from 'react';
import { Card } from '../../../shared/ui/Card';

interface AdminStatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  accentClass?: string;
}

export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  helper,
  icon,
  accentClass = 'bg-[#DCE8F8] text-[#1E3A5F]',
}) => (
  <Card padding="sm" className="flex items-center gap-3.5 text-left">
    <div
      className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${accentClass}`}
      aria-hidden="true"
    >
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-gray-500 truncate">{label}</p>
      <p className="text-2xl font-extrabold text-gray-900 leading-tight">{value}</p>
      {helper && <p className="text-[11px] text-gray-500 mt-0.5 truncate">{helper}</p>}
    </div>
  </Card>
);

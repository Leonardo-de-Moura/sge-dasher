import React from 'react';
import { Inbox } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  actionLabel,
  onAction,
}) => (
  <div className="bg-white rounded-3xl border border-gray-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3">
    <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center" aria-hidden="true">
      {icon || <Inbox className="w-6 h-6" />}
    </div>
    <h3 className="text-sm sm:text-base font-bold text-gray-800">{title}</h3>
    {description && <p className="text-xs sm:text-sm text-gray-500 max-w-md">{description}</p>}
    {actionLabel && onAction && (
      <Button variant="primary" size="sm" onClick={onAction} className="mt-2">
        {actionLabel}
      </Button>
    )}
  </div>
);

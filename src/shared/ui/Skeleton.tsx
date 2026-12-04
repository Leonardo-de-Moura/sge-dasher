import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-xl bg-gray-200/80 ${className}`}
    aria-hidden="true"
  />
);

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="space-y-3" role="status" aria-label="Carregando conteúdo">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 flex items-center gap-4"
      >
        <Skeleton className="w-14 h-16 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3" role="status" aria-label="Carregando tabela">
    {Array.from({ length: rows }).map((_, idx) => (
      <div key={idx} className="flex items-center justify-between gap-4 py-2 border-b border-gray-100 last:border-b-0">
        <div className="flex items-center gap-3 flex-1">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
    ))}
  </div>
);

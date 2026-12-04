import React from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (item: T) => React.ReactNode;
  mobileHidden?: boolean;
  align?: 'left' | 'right' | 'center';
}

export interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T) => string;
  emptyState?: React.ReactNode;
  ariaLabel?: string;
}

export function Table<T>({
  data,
  columns,
  keyExtractor,
  emptyState,
  ariaLabel = 'Tabela de dados',
}: TableProps<T>) {
  if (data.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <>
      {/* Mobile-first: stacked accessible cards (< md) */}
      <div className="space-y-3 md:hidden" role="list" aria-label={ariaLabel}>
        {data.map((item) => (
          <div
            key={keyExtractor(item)}
            role="listitem"
            className="bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs space-y-2.5 text-left"
          >
            {columns
              .filter((col) => !col.mobileHidden)
              .map((col) => (
                <div
                  key={col.key}
                  className="flex items-start justify-between gap-3 text-xs border-b border-gray-100 last:border-b-0 pb-2 last:pb-0"
                >
                  <span className="font-semibold text-gray-500 shrink-0">{col.header}</span>
                  <div className="text-right text-gray-900 font-medium min-w-0">
                    {col.render(item)}
                  </div>
                </div>
              ))}
          </div>
        ))}
      </div>

      {/* Desktop semantic table (md+) */}
      <div className="hidden md:block bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" aria-label={ariaLabel}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-gray-500 ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    }`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
              {data.map((item) => (
                <tr key={keyExtractor(item)} className="hover:bg-gray-50/60 transition-colors">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-5 py-3.5 align-middle ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      }`}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

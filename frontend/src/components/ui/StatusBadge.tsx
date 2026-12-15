import React from 'react';
import { StockStatus } from '../../types/inventory';

const STATUS_STYLES: Record<StockStatus, string> = {
  'In Stock':
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  'Low Stock':
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  'Out of Stock':
    'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  Archived:
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

const DOT_STYLES: Record<StockStatus, string> = {
  'In Stock': 'bg-emerald-500',
  'Low Stock': 'bg-amber-500',
  'Out of Stock': 'bg-rose-500',
  Archived: 'bg-slate-400',
};

export const StatusBadge: React.FC<{ status: StockStatus }> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`} />
      {status}
    </span>
  );
};

import React from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  DollarSign,
  PackageCheck,
  PackageX,
  RefreshCw,
} from 'lucide-react';
import { getStockStatus, useInventory } from '../../context/InventoryContext';
import { NavSection } from '../../types/inventory';
import { StatusBadge } from '../ui/StatusBadge';

interface OverviewViewProps {
  onNavigate: (section: NavSection) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigate }) => {
  const { products, categories, movements } = useInventory();

  const activeProducts = products.filter((p) => !p.archived);
  const totalUnits = activeProducts.reduce((sum, p) => sum + p.stock, 0);
  const totalRetailValue = activeProducts.reduce(
    (sum, p) => sum + p.sellingPrice * p.stock,
    0
  );
  const totalCostValue = activeProducts.reduce((sum, p) => sum + p.costPrice * p.stock, 0);

  const lowStockCount = activeProducts.filter(
    (p) => getStockStatus(p) === 'Low Stock'
  ).length;
  const outOfStockCount = activeProducts.filter(
    (p) => getStockStatus(p) === 'Out of Stock'
  ).length;

  const categoryBreakdown = categories
    .map((cat) => {
      const catProducts = activeProducts.filter((p) => p.category === cat.name);
      const value = catProducts.reduce((sum, p) => sum + p.sellingPrice * p.stock, 0);
      const units = catProducts.reduce((sum, p) => sum + p.stock, 0);
      return { ...cat, value, units, skuCount: catProducts.length };
    })
    .sort((a, b) => b.value - a.value);

  const maxCategoryVal = Math.max(...categoryBreakdown.map((c) => c.value), 1);

  const urgentItems = activeProducts
    .filter((p) => {
      const st = getStockStatus(p);
      return st === 'Out of Stock' || st === 'Low Stock';
    })
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 5);

  const kpis = [
    {
      label: 'Total Inventory Value',
      value: `$${totalRetailValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
      sub: `Cost basis: $${totalCostValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
      icon: DollarSign,
      tone: 'indigo',
    },
    {
      label: 'Active SKUs & Units',
      value: `${activeProducts.length} SKUs`,
      sub: `${totalUnits.toLocaleString()} total units on hand`,
      icon: PackageCheck,
      tone: 'emerald',
    },
    {
      label: 'Low Stock Warnings',
      value: `${lowStockCount}`,
      sub: 'At or below reorder threshold',
      icon: AlertTriangle,
      tone: 'amber',
    },
    {
      label: 'Out of Stock',
      value: `${outOfStockCount}`,
      sub: 'Immediate restock required',
      icon: PackageX,
      tone: 'rose',
    },
  ];

  const toneMap: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
  };

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${toneMap[kpi.tone]}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight font-mono text-slate-900 dark:text-white">
                {kpi.value}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Middle Section: Category Value & Urgent Reorders */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Inventory Value by Category */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Inventory Value by Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Retail valuation distribution across active catalog categories
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Manage categories
            </button>
          </div>

          <div className="space-y-4">
            {categoryBreakdown.map((cat) => {
              const pct = Math.round((cat.value / maxCategoryVal) * 100);
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {cat.name}
                      </span>
                      <span className="text-slate-400 font-mono">
                        {cat.skuCount} SKUs • {cat.units} units
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      ${cat.value.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Urgent Reorders */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Priority Restock Queue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                SKUs below minimum reorder point
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View all
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-100 dark:divide-slate-800">
            {urgentItems.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No urgent restocks needed right now.
              </div>
            ) : (
              urgentItems.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {item.sku} • Min {item.reorderPoint}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {item.stock}
                    </span>
                    <StatusBadge status={getStockStatus(item)} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Stock Movements */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Recent Stock Movements
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Latest inbound shipments, order fulfillments, and manual adjustments
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('movements')}
            className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Full audit log
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Delta</th>
                <th className="py-2.5 pr-4">Stock Change</th>
                <th className="py-2.5 pr-4">Reason</th>
                <th className="py-2.5">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {movements.slice(0, 6).map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium ${
                        m.type === 'Inbound'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : m.type === 'Outbound'
                            ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                      }`}
                    >
                      {m.type === 'Inbound' && <ArrowDownLeft className="h-3 w-3" />}
                      {m.type === 'Outbound' && <ArrowUpRight className="h-3 w-3" />}
                      {m.type === 'Adjustment' && <RefreshCw className="h-3 w-3" />}
                      {m.type}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-900 dark:text-white">{m.productName}</div>
                    <div className="font-mono text-[11px] text-slate-400">{m.sku}</div>
                  </td>
                  <td
                    className={`py-3 pr-4 font-mono font-semibold ${
                      m.delta >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {m.delta >= 0 ? `+${m.delta}` : m.delta}
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-600 dark:text-slate-300">
                    {m.previousStock} → {m.newStock}
                  </td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                    {m.reason}
                  </td>
                  <td className="py-3 text-slate-500 dark:text-slate-400">{m.performedBy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

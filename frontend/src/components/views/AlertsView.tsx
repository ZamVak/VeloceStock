import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, PackagePlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getStockStatus, useInventory } from '../../context/InventoryContext';
import { MovementType, Product } from '../../types/inventory';
import { StockAdjustModal } from '../modals/StockAdjustModal';
import { StatusBadge } from '../ui/StatusBadge';

export const AlertsView: React.FC = () => {
  const { user } = useAuth();
  const { products, suppliers, adjustStock } = useInventory();
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);

  const alertProducts = products
    .filter((p) => {
      const st = getStockStatus(p);
      return st === 'Out of Stock' || st === 'Low Stock';
    })
    .sort((a, b) => a.stock - b.stock);

  const supplierMap = new Map(suppliers.map((s) => [s.id, s]));

  const handleConfirm = (
    productId: string,
    delta: number,
    type: MovementType,
    reason: string
  ) => {
    adjustStock(productId, delta, type, reason, user?.name || 'Admin');
  };

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Active Replenishment Alerts ({alertProducts.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              SKUs currently at or below their configured reorder threshold
            </p>
          </div>
        </div>
      </div>

      {alertProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center space-y-2">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            All stock levels are healthy
          </div>
          <p className="text-xs text-slate-500">
            No active SKUs are currently below their reorder threshold.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alertProducts.map((p) => {
            const sup = supplierMap.get(p.supplierId);
            const recommendedOrder = Math.max(20, p.reorderPoint * 3 - p.stock);
            return (
              <div
                key={p.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {p.name}
                    </div>
                    <div className="text-xs font-mono text-slate-400 mt-0.5">
                      {p.sku} • Bin {p.warehouseBin}
                    </div>
                  </div>
                  <StatusBadge status={getStockStatus(p)} />
                </div>

                <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                  <div>
                    <div className="text-slate-400">On Hand</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                      {p.stock} units
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Reorder Min</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                      {p.reorderPoint} units
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Lead Time</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                      {sup ? `${sup.leadTimeDays} days` : '—'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-slate-500 truncate">
                    Supplier: <strong className="text-slate-700 dark:text-slate-300">{sup?.name || 'Direct'}</strong>
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        adjustStock(
                          p.id,
                          recommendedOrder,
                          'Inbound',
                          `Quick restock (+${recommendedOrder}) from alert queue`,
                          user?.name || 'Admin'
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <PackagePlus className="h-3.5 w-3.5" />
                      Quick +{recommendedOrder}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustingProduct(p)}
                      className="px-3 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Custom
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <StockAdjustModal
        product={adjustingProduct}
        onClose={() => setAdjustingProduct(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
};

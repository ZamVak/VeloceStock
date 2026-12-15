import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MovementType, Product } from '../../types/inventory';

interface StockAdjustModalProps {
  product: Product | null;
  onClose: () => void;
  onConfirm: (productId: string, delta: number, type: MovementType, reason: string) => void;
}

export const StockAdjustModal: React.FC<StockAdjustModalProps> = ({
  product,
  onClose,
  onConfirm,
}) => {
  const [type, setType] = useState<MovementType>('Inbound');
  const [quantity, setQuantity] = useState('10');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (product) {
      setType('Inbound');
      setQuantity('10');
      setReason('');
    }
  }, [product]);

  if (!product) return null;

  const qtyNum = Math.max(1, Math.floor(Number(quantity) || 0));
  const delta = type === 'Inbound' ? qtyNum : -qtyNum;
  const projected = Math.max(0, product.stock + delta);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(product.id, delta, type, reason || `${type} stock adjustment`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Adjust Stock Level
            </h3>
            <p className="text-xs font-mono text-slate-500 mt-0.5">{product.sku}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-slate-900 dark:text-white">
                {product.name}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Current on-hand: <span className="font-mono font-semibold">{product.stock}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Projected</div>
              <div className="text-base font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {projected}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Movement Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Inbound', 'Outbound', 'Adjustment'] as MovementType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2 px-3 rounded-xl text-xs font-medium border transition ${
                    type === t
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Quantity ({type === 'Inbound' ? 'Add' : 'Deduct'})
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Audit Reason / Reference
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                type === 'Inbound'
                  ? 'e.g. PO-2026-901 supplier delivery'
                  : type === 'Outbound'
                    ? 'e.g. Batch order fulfillment'
                    : 'e.g. Damaged during warehouse audit'
              }
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Confirm Adjustment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

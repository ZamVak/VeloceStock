import React, { useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import { useInventory } from '../../context/InventoryContext';

export const CategoriesView: React.FC = () => {
  const { categories, products, addCategory, deleteCategory } = useInventory();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCategory({
      name: name.trim(),
      description: description.trim() || 'Custom product category',
      color: 'indigo',
    });
    setName('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row gap-3 items-end"
      >
        <div className="flex-1 w-full">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Category Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Smart Home"
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>
        <div className="flex-[2] w-full">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short summary of SKUs in this category"
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shrink-0"
        >
          <FolderPlus className="h-4 w-4" />
          Add Category
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const catProducts = products.filter((p) => p.category === cat.name);
          const totalUnits = catProducts.reduce((s, p) => s + p.stock, 0);
          const totalVal = catProducts.reduce((s, p) => s + p.sellingPrice * p.stock, 0);

          return (
            <div
              key={cat.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {cat.description}
                  </p>
                </div>
                {catProducts.length === 0 && (
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    title="Delete empty category"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <div className="text-slate-400">SKUs</div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white">
                    {catProducts.length}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Units</div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white">
                    {totalUnits}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Value</div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white">
                    ${totalVal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  SEED_CATEGORIES,
  SEED_MOVEMENTS,
  SEED_PRODUCTS,
  SEED_SUPPLIERS,
} from '../data/seedData';
import {
  Category,
  MovementType,
  Product,
  StockMovement,
  StockStatus,
  Supplier,
} from '../types/inventory';

interface InventoryContextValue {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  movements: StockMovement[];
  addProduct: (
    product: Omit<Product, 'id' | 'updatedAt'>,
    performedBy: string
  ) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  bulkDeleteProducts: (ids: string[]) => void;
  bulkRestockProducts: (ids: string[], addQty: number, performedBy: string) => void;
  adjustStock: (
    productId: string,
    delta: number,
    type: MovementType,
    reason: string,
    performedBy: string
  ) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  deleteCategory: (id: string) => void;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  deleteSupplier: (id: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEYS = {
  products: 'velocestock_products_v1',
  categories: 'velocestock_categories_v1',
  suppliers: 'velocestock_suppliers_v1',
  movements: 'velocestock_movements_v1',
};

function loadOrSeed<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getStockStatus(product: Product): StockStatus {
  if (product.archived) return 'Archived';
  if (product.stock <= 0) return 'Out of Stock';
  if (product.stock <= product.reorderPoint) return 'Low Stock';
  return 'In Stock';
}

const InventoryContext = createContext<InventoryContextValue | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    loadOrSeed(STORAGE_KEYS.products, SEED_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    loadOrSeed(STORAGE_KEYS.categories, SEED_CATEGORIES)
  );
  const [suppliers, setSuppliers] = useState<Supplier[]>(() =>
    loadOrSeed(STORAGE_KEYS.suppliers, SEED_SUPPLIERS)
  );
  const [movements, setMovements] = useState<StockMovement[]>(() =>
    loadOrSeed(STORAGE_KEYS.movements, SEED_MOVEMENTS)
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.suppliers, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.movements, JSON.stringify(movements));
  }, [movements]);

  const addProduct = (
    productData: Omit<Product, 'id' | 'updatedAt'>,
    performedBy: string
  ) => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      updatedAt: now,
    };
    setProducts((prev) => [newProduct, ...prev]);

    if (newProduct.stock > 0) {
      const movement: StockMovement = {
        id: `mov-${Date.now()}`,
        productId: newProduct.id,
        sku: newProduct.sku,
        productName: newProduct.name,
        type: 'Inbound',
        delta: newProduct.stock,
        previousStock: 0,
        newStock: newProduct.stock,
        reason: 'Initial SKU stock entry',
        performedBy,
        timestamp: now,
      };
      setMovements((prev) => [movement, ...prev]);
    }
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: now } : p))
    );
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const bulkDeleteProducts = (ids: string[]) => {
    const idSet = new Set(ids);
    setProducts((prev) => prev.filter((p) => !idSet.has(p.id)));
  };

  const bulkRestockProducts = (ids: string[], addQty: number, performedBy: string) => {
    if (addQty <= 0) return;
    const now = new Date().toISOString();
    const idSet = new Set(ids);
    const newMovements: StockMovement[] = [];

    setProducts((prev) =>
      prev.map((p) => {
        if (!idSet.has(p.id)) return p;
        const nextStock = p.stock + addQty;
        newMovements.push({
          id: `mov-${Date.now()}-${p.id}`,
          productId: p.id,
          sku: p.sku,
          productName: p.name,
          type: 'Inbound',
          delta: addQty,
          previousStock: p.stock,
          newStock: nextStock,
          reason: 'Bulk restock action',
          performedBy,
          timestamp: now,
        });
        return { ...p, stock: nextStock, updatedAt: now };
      })
    );

    if (newMovements.length > 0) {
      setMovements((prev) => [...newMovements, ...prev]);
    }
  };

  const adjustStock = (
    productId: string,
    delta: number,
    type: MovementType,
    reason: string,
    performedBy: string
  ) => {
    const now = new Date().toISOString();
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextStock = Math.max(0, p.stock + delta);
        const actualDelta = nextStock - p.stock;
        const movement: StockMovement = {
          id: `mov-${Date.now()}`,
          productId: p.id,
          sku: p.sku,
          productName: p.name,
          type,
          delta: actualDelta,
          previousStock: p.stock,
          newStock: nextStock,
          reason: reason.trim() || `${type} stock update`,
          performedBy,
          timestamp: now,
        };
        setMovements((mPrev) => [movement, ...mPrev]);
        return { ...p, stock: nextStock, updatedAt: now };
      })
    );
  };

  const addCategory = (category: Omit<Category, 'id'>) => {
    setCategories((prev) => [...prev, { ...category, id: `cat-${Date.now()}` }]);
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  };

  const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
    setSuppliers((prev) => [...prev, { ...supplier, id: `sup-${Date.now()}` }]);
  };

  const deleteSupplier = (id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  };

  const resetDemoData = () => {
    setProducts(SEED_PRODUCTS);
    setCategories(SEED_CATEGORIES);
    setSuppliers(SEED_SUPPLIERS);
    setMovements(SEED_MOVEMENTS);
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        categories,
        suppliers,
        movements,
        addProduct,
        updateProduct,
        deleteProduct,
        bulkDeleteProducts,
        bulkRestockProducts,
        adjustStock,
        addCategory,
        deleteCategory,
        addSupplier,
        deleteSupplier,
        resetDemoData,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used inside InventoryProvider');
  return ctx;
}

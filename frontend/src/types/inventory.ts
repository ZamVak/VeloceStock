export type UserRole = 'Super Admin' | 'Inventory Manager' | 'Warehouse Staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  createdAt: string;
}

export interface StoredUser extends User {
  password: string;
}

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Archived';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  supplierId: string;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  reorderPoint: number;
  warehouseBin: string;
  archived?: boolean;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  leadTimeDays: number;
  location: string;
}

export type MovementType = 'Inbound' | 'Outbound' | 'Adjustment';

export interface StockMovement {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  type: MovementType;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: string;
  timestamp: string;
}

export type NavSection =
  | 'overview'
  | 'products'
  | 'alerts'
  | 'movements'
  | 'categories'
  | 'suppliers'
  | 'settings';

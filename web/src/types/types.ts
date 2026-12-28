// ===== AUTH TYPES =====
export type UserRole = "admin" | "inventory_manager" | "staff" | "pending";

// Outgoing (Frontend -> Backend)
export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  name: string;
  email: string;
  password: string;
}

export interface GoogleLoginPayload {
  id_token: string;
}

// Incoming (Backend -> Frontend)
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  role: UserRole;
}

// ===== ITEMS TYPES =====
// Outgoing (Frontend -> Backend)
export interface ItemPayload {
  name: string;
  category: string;
  quantity: number;
}

// Incoming (Backend -> Frontend)
export interface Item {
  id: number;
  name: string;
  category: string;
  quantity: number;
  created_by: number;
}

export interface ItemPage {
  page: number;
  limit: number;
  total: number;
  items: Item[];
}

// ===== STOCK LEDGER TYPES =====
export type StockMovementType = "IN" | "OUT";

// Outgoing (Frontend -> Backend)
export interface CreateStockLedgerPayload {
  itemId: number;
  type: StockMovementType;
  quantity: number;
  note?: string;
}

// Incoming (Backend -> Frontend)
export interface StockLedgerEntry {
  id: number;
  itemId: number;
  itemName: string;
  type: StockMovementType;
  quantity: number;
  note: string | null;
  performedBy: number; // users.id
  createdAt: string; // ISO date text
}

export interface CreateStockLedgerResponse {
  updatedQuantity: number;
  entry: StockLedgerEntry;
}

// ===== USER TYPES =====
export type AssignableRole = "inventory_manager" | "staff" | "pending";

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// ===== ROLE RULES =====
// Admin and inventory manager can change quantity and delete items
export function canManageStock(role: UserRole | null) {
  return role === "admin" || role === "inventory_manager";
}

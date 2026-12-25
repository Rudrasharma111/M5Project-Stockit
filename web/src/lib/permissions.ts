import { UserRole } from "@/types/auth.types";

export const ROLE_LABELS: Record<UserRole, string> = {
  pending: "Pending Approval",
  staff: "Staff",
  inventory_manager: "Inventory Manager",
  admin: "Admin",
};

export function isAdmin(role: UserRole | null | undefined): boolean {
  return role === "admin";
}

export function canDelete(role: UserRole | null | undefined): boolean {
  return role === "admin" || role === "inventory_manager";
}
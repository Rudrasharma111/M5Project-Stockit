import { apiClient } from "@/lib/apiClient";

export type AssignableRole = "inventory_manager" | "staff" | "pending";

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export function getUsersApi() {
  return apiClient<ManagedUser[]>("/users");
}

export function updateUserRoleApi(userId: number, role: AssignableRole) {
  return apiClient<ManagedUser>(`/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}
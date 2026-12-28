import type { AssignableRole, ManagedUser } from "@/types/types";
import { FASTAPI_URL, request } from "@/lib/client";

// Get all users
export function getUsersApi() {
  return request<ManagedUser[]>(FASTAPI_URL, "/users");
}

// Change one user's role
export function updateUserRoleApi(id: number, role: AssignableRole) {
  return request<ManagedUser>(FASTAPI_URL, `/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role: role }),
  });
}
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
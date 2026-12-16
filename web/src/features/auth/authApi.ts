import { apiClient } from "@/lib/apiClient";
import { AuthResponse, LoginPayload, SignupPayload } from "@/types/auth.types";

export function loginApi(payload: LoginPayload) {
  return apiClient<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function signupApi(payload: SignupPayload) {
  return apiClient<AuthResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
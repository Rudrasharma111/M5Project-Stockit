import { apiClient } from "@/lib/apiClient";
import {
  AuthResponse,
  GoogleLoginPayload,
  LoginPayload,
  SignupPayload,
  User,
} from "@/types/auth.types";

export function loginApi(payload: LoginPayload) {
  return apiClient<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function signupApi(payload: SignupPayload) {
  return apiClient<User>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function googleLoginApi(payload: GoogleLoginPayload) {
  return apiClient<AuthResponse>("/auth/google", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
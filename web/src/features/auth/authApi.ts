// Login and signup calls. FastAPI (:8000) /auth.
import type { AuthResponse, GoogleLoginPayload, LoginPayload, SignupPayload, User } from "@/types/types";
import { FASTAPI_URL, request } from "@/lib/client";

export function loginApi(data: LoginPayload) {
  return request<AuthResponse>(FASTAPI_URL, "/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function signupApi(data: SignupPayload) {
  return request<User>(FASTAPI_URL, "/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function googleLoginApi(data: GoogleLoginPayload) {
  return request<AuthResponse>(FASTAPI_URL, "/auth/google", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
"use client";

import { createContext, useContext, useState } from "react";
import {AuthResponse,LoginPayload, SignupPayload,UserRole,} from "@/types/types";
import { googleLoginApi, loginApi, signupApi } from "./authApi";

interface AuthContextType {
  token: string | null;
  role: UserRole | null;
  login: (payload: LoginPayload) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // 1. Hydrate initial auth state from localStorage on first client render
  const [auth, setAuth] = useState<{
    token: string | null;
    role: UserRole | null;
  }>(() => {
    if (typeof window === "undefined") return { token: null, role: null };
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role") as UserRole | null;
    return token && token !== "undefined" && role
      ? { token, role }
      : { token: null, role: null };
  });

  // 2. Persist token and role in localStorage and sync React state
  function saveSession(data: AuthResponse) {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("role", data.role);
    setAuth({ token: data.access_token, role: data.role });
  }

  // 3. Authenticate with email/password against FastAPI and save the session
  async function login(payload: LoginPayload) {
    const data = await loginApi(payload);
    saveSession(data);
  }

  // 4. Authenticate with a Google ID token and save the session
  async function googleLogin(idToken: string) {
    const data = await googleLoginApi({ id_token: idToken });
    saveSession(data);
  }

  // 5. Register a new account first, then sign in with the same credentials
  async function signup(payload: SignupPayload) {
    await signupApi(payload);
    await login({ email: payload.email, password: payload.password });
  }

  // 6. Clear stored credentials and reset auth state
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setAuth({ token: null, role: null });
  }

  // 7. Provide auth state and actions to descendant pages and components
  return (
    <AuthContext.Provider
      value={{ ...auth, login, googleLogin, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
// 8. Consume AuthContext and fail fast if used outside AuthProvider
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
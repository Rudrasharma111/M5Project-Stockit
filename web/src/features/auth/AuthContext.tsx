"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { AuthResponse, LoginPayload, SignupPayload, UserRole } from "@/types/auth.types";
import { googleLoginApi, loginApi, signupApi } from "./authApi";

// Types for auth state and actions
interface AuthContextType {
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (payload: LoginPayload, remember?: boolean) => Promise<void>;
  googleLogin: (idToken: string, remember?: boolean) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Use localStorage if remember is true, else sessionStorage
function getStorage(remember: boolean) {
  return remember ? localStorage : sessionStorage;
}

// Clear token and role from both storages
function clearStorage() {
  for (const store of [localStorage, sessionStorage]) {
    store.removeItem("token");
    store.removeItem("role");
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore saved session on page load
  useEffect(() => {
    for (const store of [localStorage, sessionStorage]) {
      const savedToken = store.getItem("token");
      const savedRole = store.getItem("role") as UserRole | null;
      if (savedToken && savedToken !== "undefined" && savedRole) {
        setToken(savedToken);
        setRole(savedRole);
        break;
      }
    }
    setIsLoading(false);
  }, []);

  // Save session to storage and update state
  function saveSession(data: AuthResponse, remember: boolean) {
    clearStorage();
    const store = getStorage(remember);
    store.setItem("token", data.access_token);
    store.setItem("role", data.role);
    setToken(data.access_token);
    setRole(data.role);
  }

  // Email/password login
  async function login(payload: LoginPayload, remember = true) {
    saveSession(await loginApi(payload), remember);
  }

  // Google login
  async function googleLogin(idToken: string, remember = true) {
    saveSession(await googleLoginApi({ id_token: idToken }), remember);
  }

  // Create account and auto-login
  async function signup(payload: SignupPayload) {
    await signupApi(payload);
    await login({ email: payload.email, password: payload.password }, true);
  }

  // Clear login data
  function logout() {
    clearStorage();
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ token, role, isLoading, login, googleLogin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to access auth from any component
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
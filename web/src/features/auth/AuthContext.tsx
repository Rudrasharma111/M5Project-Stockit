"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { LoginPayload, SignupPayload, UserRole } from "@/types/auth.types";
import { loginApi, signupApi } from "./authApi";

interface AuthContextType {
  token: string | null;
  role: UserRole | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedRole = localStorage.getItem("role") as UserRole | null;
    if (savedToken && savedToken !== "undefined" && savedRole) {
      setToken(savedToken);
      setRole(savedRole);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
    }
    setIsLoading(false);
  }, []);

  async function login(payload: LoginPayload) {
    const data = await loginApi(payload);
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("role", data.role);
    setToken(data.access_token);
    setRole(data.role);
  }

  async function signup(payload: SignupPayload) {
    await signupApi(payload);
    await login({ email: payload.email, password: payload.password });
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider value={{ token, role, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
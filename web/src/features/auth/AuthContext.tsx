"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  AuthResponse,
  LoginPayload,
  SignupPayload,
  UserRole,
} from "@/types/auth.types";
import { googleLoginApi, loginApi, signupApi } from "./authApi";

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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const lsToken = localStorage.getItem("token");
    const lsRole = localStorage.getItem("role") as UserRole | null;
    const ssToken = sessionStorage.getItem("token");
    const ssRole = sessionStorage.getItem("role") as UserRole | null;

    if (lsToken && lsToken !== "undefined" && lsRole) {
      setToken(lsToken);
      setRole(lsRole);
    } else if (ssToken && ssToken !== "undefined" && ssRole) {
      setToken(ssToken);
      setRole(ssRole);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("role");
    }
    setIsLoading(false);
  }, []);

  function saveSession(data: AuthResponse, remember: boolean) {
    const primary = remember ? localStorage : sessionStorage;
    const secondary = remember ? sessionStorage : localStorage;

    secondary.removeItem("token");
    secondary.removeItem("role");

    primary.setItem("token", data.access_token);
    primary.setItem("role", data.role);

    setToken(data.access_token);
    setRole(data.role);
  }

  async function login(payload: LoginPayload, remember = true) {
    const data = await loginApi(payload);
    saveSession(data, remember);
  }

  async function googleLogin(idToken: string, remember = true) {
    const data = await googleLoginApi({ id_token: idToken });
    saveSession(data, remember);
  }

  async function signup(payload: SignupPayload) {
    await signupApi(payload);
    await login({ email: payload.email, password: payload.password }, true);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
    setToken(null);
    setRole(null);
  }

  return (
    <AuthContext.Provider
      value={{ token, role, isLoading, login, googleLogin, signup, logout }}
    >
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
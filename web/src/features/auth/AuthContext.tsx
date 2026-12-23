"use client"; // Browser-side React hooks and localStorage require this Next.js client directive

import { createContext, useContext, useState } from "react";
import { AuthResponse, LoginPayload, SignupPayload, UserRole } from "@/types/auth.types";
import { googleLoginApi, loginApi, signupApi } from "./authApi";

// Shape of the authentication state and actions exposed to the app
interface AuthContextType {
  token: string | null;
  role: UserRole | null;
  login: (payload: LoginPayload) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
}

// Global auth context instance; null catches usage outside AuthProvider
const AuthContext = createContext<AuthContextType | null>(null);

// Read persisted session from localStorage safely (returns null pair during SSR)
function readSavedAuth(): { token: string | null; role: UserRole | null } {
  if (typeof window === "undefined") return { token: null, role: null };
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role") as UserRole | null;
  return token && token !== "undefined" && role ? { token, role } : { token: null, role: null };
}

// Wraps app components and provides auth state + actions
export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Lazy initializer hydrates auth state on first client render without a useEffect
  const [auth, setAuth] = useState(readSavedAuth);

  // Persist token and role in localStorage and sync React state
  function saveSession(data: AuthResponse) {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("role", data.role);
    setAuth({ token: data.access_token, role: data.role });
  }

  // Email/password login
  async function login(payload: LoginPayload) {
    saveSession(await loginApi(payload));
  }

  // Google Sign-In using ID token
  async function googleLogin(idToken: string) {
    saveSession(await googleLoginApi({ id_token: idToken }));
  }

  // Register a new user and immediately sign them in
  async function signup(payload: SignupPayload) {
    await signupApi(payload);
    await login({ email: payload.email, password: payload.password });
  }

  // Clear persisted credentials and reset auth state
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setAuth({ token: null, role: null });
  }

  return (
    <AuthContext.Provider value={{ ...auth, login, googleLogin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook for components to consume auth context with a clear guard error
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
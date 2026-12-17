"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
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

const SERVER_SNAPSHOT = "loading";
const EMPTY_SNAPSHOT = "empty";
const authListeners = new Set<() => void>();

function subscribeAuth(listener: () => void) {
  authListeners.add(listener);
  const handleStorage = () => listener();
  window.addEventListener("storage", handleStorage);
  return () => {
    authListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function notifyAuthChange() {
  authListeners.forEach((listener) => listener());
}

function readAuthSnapshot(): string {
  try {
    const lsToken = localStorage.getItem("token");
    const lsRole = localStorage.getItem("role");
    if (lsToken && lsToken !== "undefined" && lsRole) {
      return JSON.stringify({ token: lsToken, role: lsRole });
    }

    const ssToken = sessionStorage.getItem("token");
    const ssRole = sessionStorage.getItem("role");
    if (ssToken && ssToken !== "undefined" && ssRole) {
      return JSON.stringify({ token: ssToken, role: ssRole });
    }
  } catch {
    return EMPTY_SNAPSHOT;
  }

  return EMPTY_SNAPSHOT;
}

function getServerSnapshot(): string {
  return SERVER_SNAPSHOT;
}

function clearStoredSession() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role");
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeAuth,
    readAuthSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    if (snapshot === EMPTY_SNAPSHOT) {
      clearStoredSession();
    }
  }, [snapshot]);

  const { token, role } = useMemo<{
    token: string | null;
    role: UserRole | null;
  }>(() => {
    if (snapshot === SERVER_SNAPSHOT || snapshot === EMPTY_SNAPSHOT) {
      return { token: null, role: null };
    }
    try {
      const parsed = JSON.parse(snapshot) as {
        token?: string;
        role?: UserRole;
      };
      if (parsed.token && parsed.role) {
        return { token: parsed.token, role: parsed.role };
      }
    } catch {
      // Ignore malformed snapshots.
    }
    return { token: null, role: null };
  }, [snapshot]);

  const isLoading = snapshot === SERVER_SNAPSHOT;

  function saveSession(data: AuthResponse, remember: boolean) {
    const primary = remember ? localStorage : sessionStorage;
    const secondary = remember ? sessionStorage : localStorage;

    secondary.removeItem("token");
    secondary.removeItem("role");

    primary.setItem("token", data.access_token);
    primary.setItem("role", data.role);

    notifyAuthChange();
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
    clearStoredSession();
    notifyAuthChange();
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
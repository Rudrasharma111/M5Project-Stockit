const BASE_URL = process.env.NEXT_PUBLIC_FASTAPI_URL || "http://localhost:8000";

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export function handleUnauthorized() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  window.location.replace("/login");
}

export async function apiClient<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401 && token) handleUnauthorized();
  if (!res.ok) throw new Error(`Error: ${res.status}`);
  return res.status === 204 ? (undefined as T) : res.json();
}
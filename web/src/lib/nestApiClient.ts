import { ApiError, handleUnauthorized } from "./apiClient";

const BASE_URL = (
  process.env.NEXT_PUBLIC_NEST_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

export async function nestApiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401 && token) handleUnauthorized();
  if (!res.ok) throw new ApiError(`Error: ${res.status}`, res.status);
  return res.status === 204 ? (undefined as T) : res.json();
}
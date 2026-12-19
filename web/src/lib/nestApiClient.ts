import { ApiError, handleUnauthorized } from "./apiClient";

const NEST_API_URL = (
  process.env.NEXT_PUBLIC_NEST_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

export async function nestApiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("token") || sessionStorage.getItem("token")
      : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${NEST_API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errorData = await response.json();
      if (Array.isArray(errorData?.message)) {
        message = errorData.message.join(", ");
      } else if (typeof errorData?.message === "string") {
        message = errorData.message;
      } else if (typeof errorData?.detail === "string") {
        message = errorData.detail;
      }
    } catch {}

    if (response.status === 401 && token) {
      handleUnauthorized();
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
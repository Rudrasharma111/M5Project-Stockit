export const FASTAPI_URL =
  process.env.NEXT_PUBLIC_FASTAPI_URL || "http://localhost:8000";
export const NEST_URL =
  process.env.NEXT_PUBLIC_NEST_API_URL || "http://localhost:4000";

function readError(
  data: { detail?: unknown; message?: unknown } | null,
  status: number,): string {
  let error: unknown = data?.detail ?? data?.message;
  if (Array.isArray(error)) error = error[0]; // show the first problem
  if (typeof error === "string") return error;
  const item = error as { msg?: string } | undefined; // FastAPI 422
  return item?.msg ?? `Request failed (${status})`;
}

function goToLogin() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  window.location.replace("/login");
}

export async function request<T>(
  baseUrl: string,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token =
    typeof window === "undefined" ? null : localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  // 2. Send the request
  const res = await fetch(baseUrl + path, { ...init, headers });

  const isExpired = res.status === 401 && token && !path.startsWith("/auth/");

  if (isExpired) {
    goToLogin();
    throw new Error("Session expired, please log in again");
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(readError(data, res.status));
  return data as T;
}

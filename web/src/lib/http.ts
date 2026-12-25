export function createClient(baseUrl: string) {
  return async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = typeof window === "undefined" ? null : localStorage.getItem("token");

    const res = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });

    // Handle 401 Unauthorized: clear localStorage and redirect to login
    if (res.status === 401 && token) {
      localStorage.clear();
      window.location.replace("/login");
    }

    if (res.status === 204) return undefined as T; // No Content

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      // Handle error response: extract message from data or use status text
      const error = [data?.detail ?? data?.message].flat()[0];
      throw new Error(error?.msg ?? error ?? `HTTP ${res.status}`);
    }
    return data as T;
  };
}
import { createClient } from "./http";

export const apiClient = createClient(
  process.env.NEXT_PUBLIC_FASTAPI_URL || "http://localhost:8000"
);
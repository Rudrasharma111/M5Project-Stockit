import { createClient } from "./http";

export const nestApiClient = createClient(
  process.env.NEXT_PUBLIC_NEST_API_URL || "http://localhost:4000"
);
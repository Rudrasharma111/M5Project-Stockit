import { apiClient } from "@/lib/apiClient";
import type { Item, ItemPage, ItemPayload } from "@/types/item.types";

export function getItemsApi(page = 1, limit = 10, search = "") {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), search });
  return apiClient<ItemPage>(`/items?${query}`);
}

export function createItemApi(data: ItemPayload) {
  return apiClient<Item>("/items", { method: "POST", body: JSON.stringify(data) });
}

// quantity optional hai: sirf badalne par bhejte hain
export function updateItemApi(id: number, data: { name: string; category: string; quantity?: number }) {
  return apiClient<Item>(`/items/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteItemApi(id: number) {
  return apiClient<void>(`/items/${id}`, { method: "DELETE" });
}
// Item calls. FastAPI (:8000) /items.
import type { Item, ItemPage, ItemPayload } from "@/types/types";
import { FASTAPI_URL, request } from "@/lib/client";

// One page of items, with optional search
export function getItemsApi(page: number, limit: number, search = "") {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), search });
  return request<ItemPage>(FASTAPI_URL, `/items?${query}`);
}

// For the sell form. Note: shows only the first 100 items
export async function getAllItemsApi() {
  const data = await getItemsApi(1, 100);
  return data.items;
}

// Add a new item
export function createItemApi(data: ItemPayload) {
  return request<Item>(FASTAPI_URL, "/items", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Edit an item (quantity is sent only if it changed)
export function updateItemApi(id: number, data: { name: string; category: string; quantity?: number }) {
  return request<Item>(FASTAPI_URL, `/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// Delete an item
export function deleteItemApi(id: number) {
  return request<void>(FASTAPI_URL, `/items/${id}`, { method: "DELETE" });
}
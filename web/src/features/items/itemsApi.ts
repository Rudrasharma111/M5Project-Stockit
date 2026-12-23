import { apiClient } from "@/lib/apiClient";
import type { Item, ItemPage, ItemPayload } from "@/types/item.types";

// Filters for searching or filtering items on the list page
export interface ItemListParams {
  search?: string;
  category?: string;
}

// Payload for editing an item; quantity is optional so stock isn't overwritten by mistake
export interface ItemUpdatePayload {
  name: string;
  category: string;
  quantity?: number;
}

// Fetch a paginated list of items with optional search and category filters
export function getItemsApi(page = 1, limit = 10, params?: ItemListParams) {
  const qs = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const search = params?.search?.trim();
  const category = params?.category?.trim();

  if (search) qs.set("search", search);
  if (category) qs.set("category", category);

  return apiClient<ItemPage>(`/items?${qs.toString()}`);
}

// Create a new item
export function createItemApi(payload: ItemPayload) {
  return apiClient<Item>("/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Update an existing item by ID
export function updateItemApi(id: number, payload: ItemUpdatePayload) {
  return apiClient<Item>(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

// Delete an item by ID
export function deleteItemApi(id: number) {
  return apiClient<void>(`/items/${id}`, {
    method: "DELETE",
  });
}
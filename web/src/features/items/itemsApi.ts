import { apiClient } from "@/lib/apiClient";
import { Item, ItemPage, ItemPayload } from "@/types/item.types";

export function getItemsApi(page = 1, limit = 10) {
  return apiClient<ItemPage>(`/items?page=${page}&limit=${limit}`);
}

export function createItemApi(payload: ItemPayload) {
  return apiClient<Item>("/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateItemApi(id: number, payload: ItemPayload) {
  return apiClient<Item>(`/items/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteItemApi(id: number) {
  return apiClient<void>(`/items/${id}`, {
    method: "DELETE",
  });
}
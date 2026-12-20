import { apiClient } from "@/lib/apiClient";
import { Item, ItemPage, ItemPayload } from "@/types/item.types";

export type ItemSort =
  | "id_asc"
  | "id_desc"
  | "name_asc"
  | "name_desc"
  | "qty_asc"
  | "qty_desc";

export interface ItemListParams {
  search?: string;
  category?: string;
  brand?: string;
  sort?: ItemSort;
}

export function getItemsApi(page = 1, limit = 10, params?: ItemListParams) {
  const qs = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (params?.search?.trim()) qs.set("search", params.search.trim());
  if (params?.category?.trim()) qs.set("category", params.category.trim());
  if (params?.brand?.trim()) qs.set("brand", params.brand.trim());
  if (params?.sort) qs.set("sort", params.sort);
  return apiClient<ItemPage>(`/items?${qs.toString()}`);
}

export function createItemApi(payload: ItemPayload) {
  return apiClient<Item>("/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateItemApi(id: number, payload: Omit<ItemPayload, "quantity"> & { quantity?: number }) {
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
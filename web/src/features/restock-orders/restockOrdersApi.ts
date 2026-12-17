import { nestApiClient } from "@/lib/nestApiClient";
import {
  CreateRestockOrderPayload,
  DeleteRestockOrderResponse,
  RestockOrder,
  RestockStatus,
  UpdateRestockStatusPayload,
  UpdateRestockStatusResponse,
} from "@/types/restock-order.types";

export function getRestockOrdersApi(status?: RestockStatus) {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return nestApiClient<RestockOrder[]>(`/restock-orders${query}`);
}

export function getRestockOrderApi(id: number) {
  return nestApiClient<RestockOrder>(`/restock-orders/${id}`);
}

export function createRestockOrderApi(payload: CreateRestockOrderPayload) {
  return nestApiClient<RestockOrder>("/restock-orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateRestockStatusApi(
  id: number,
  payload: UpdateRestockStatusPayload,
) {
  return nestApiClient<UpdateRestockStatusResponse>(
    `/restock-orders/${id}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteRestockOrderApi(id: number) {
  return nestApiClient<DeleteRestockOrderResponse>(`/restock-orders/${id}`, {
    method: "DELETE",
  });
}
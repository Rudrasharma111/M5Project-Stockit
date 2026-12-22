export type RestockStatus = "REQUESTED" | "APPROVED" | "ORDERED" | "RECEIVED";

// Outgoing (Frontend -> Backend)
export interface CreateRestockOrderPayload {
  itemId: number;
  requestedQty: number;
}

export interface UpdateRestockStatusPayload {
  status: RestockStatus;
}

// Incoming (Backend -> Frontend)
export interface RestockOrder {
  id: number;
  itemId: number;
  itemName: string;
  requestedQty: number;
  status: RestockStatus;
  requestedBy: number;
}

export interface UpdateRestockStatusResponse {
  order: RestockOrder;
  stockUpdated: boolean;
}
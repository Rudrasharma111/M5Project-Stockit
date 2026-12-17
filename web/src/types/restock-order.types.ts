import { StockLedgerEntry } from "./stock-ledger.types";

export type RestockStatus = "REQUESTED" | "APPROVED" | "ORDERED" | "RECEIVED";

export interface RestockOrder {
  id: number;
  itemId: number;
  itemName: string;
  requestedQty: number;
  status: RestockStatus;
  supplierName: string | null;
  note: string | null;
  requestedBy: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRestockOrderPayload {
  itemId: number;
  requestedQty: number;
  supplierName?: string;
  note?: string;
}

export interface UpdateRestockStatusPayload {
  status: RestockStatus;
  note?: string;
}

export interface UpdateRestockStatusResponse {
  order: RestockOrder;
  stockUpdated: boolean;
  updatedQuantity: number | null;
  ledgerEntry: StockLedgerEntry | null;
}

export interface DeleteRestockOrderResponse {
  deleted: true;
  id: number;
}
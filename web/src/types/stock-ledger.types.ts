export type StockMovementType = "IN" | "OUT";

export interface StockLedgerEntry {
  id: number;
  itemId: number;
  itemName: string;
  type: StockMovementType;
  quantity: number;
  note: string | null;
  performedBy: number;
  createdAt: string;
}

export interface CreateStockLedgerPayload {
  itemId: number;
  type: StockMovementType;
  quantity: number;
  note?: string;
}

export interface CreateStockLedgerResponse {
  updatedQuantity: number;
  entry: StockLedgerEntry;
}
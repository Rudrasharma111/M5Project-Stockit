export type StockMovementType = "IN" | "OUT";

// Outgoing (Frontend -> Backend)
export interface CreateStockLedgerPayload {
  itemId: number;
  type: StockMovementType;
  quantity: number;
}

// Incoming (Backend -> Frontend)
export interface StockLedgerEntry {
  id: number;
  itemId: number;
  itemName: string;
  type: StockMovementType;
  quantity: number;
  performedBy: number;
}

export interface CreateStockLedgerResponse {
  updatedQuantity: number;
  entry: StockLedgerEntry;
}
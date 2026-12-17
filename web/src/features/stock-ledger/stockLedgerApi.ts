import { nestApiClient } from "@/lib/nestApiClient";
import {
  CreateStockLedgerPayload,
  CreateStockLedgerResponse,
  StockLedgerEntry,
} from "@/types/stock-ledger.types";

export function getStockLedgerApi(itemId?: number) {
  const query = itemId !== undefined ? `?itemId=${itemId}` : "";
  return nestApiClient<StockLedgerEntry[]>(`/stock-ledger${query}`);
}

export function createStockLedgerEntryApi(payload: CreateStockLedgerPayload) {
  return nestApiClient<CreateStockLedgerResponse>("/stock-ledger", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
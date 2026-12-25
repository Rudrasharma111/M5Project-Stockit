import { nestApiClient } from "@/lib/nestApiClient";
import {
  CreateStockLedgerPayload,
  CreateStockLedgerResponse,
  StockLedgerEntry,
} from "@/types/stock-ledger.types";

export function getStockLedgerApi() {
  return nestApiClient<StockLedgerEntry[]>("/stock-ledger", {
    method: "GET",
  });
}

export function createStockLedgerEntryApi(payload: CreateStockLedgerPayload) {
  return nestApiClient<CreateStockLedgerResponse>("/stock-ledger", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
import type { CreateStockLedgerPayload, CreateStockLedgerResponse, StockLedgerEntry } from "@/types/types";
import { NEST_URL, request } from "@/lib/client";

export function getStockLedgerApi() {
  return request<StockLedgerEntry[]>(NEST_URL, "/stock-ledger");
}

export function createStockLedgerEntryApi(data: CreateStockLedgerPayload) {
  return request<CreateStockLedgerResponse>(NEST_URL, "/stock-ledger", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
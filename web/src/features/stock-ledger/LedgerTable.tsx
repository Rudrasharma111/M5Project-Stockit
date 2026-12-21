"use client";

import { useState } from "react";
import type { Item } from "@/types/item.types";
import type { StockLedgerEntry } from "@/types/stock-ledger.types";

interface LedgerTableProps {
  entries: StockLedgerEntry[];
  items?: Item[];
  userNames?: Record<number, string>;
  pageSize?: number;
}

function formatLedgerUser(
  row: Record<string, unknown>,
  userNames: Record<number, string> = {}
): string {
  const nested =
    row.user && typeof row.user === "object"
      ? (row.user as Record<string, unknown>)
      : null;
  const candidate =
    row.performedByName ??
    row.performed_by_name ??
    row.userName ??
    row.user_name ??
    row.actorName ??
    row.actor_name ??
    nested?.name ??
    nested?.fullName ??
    nested?.email;
  if (typeof candidate === "string" && candidate.trim()) {
    return candidate.trim();
  }
  const fallbackId =
    row.performedBy ??
    row.performed_by ??
    row.userId ??
    row.user_id ??
    row.createdBy ??
    row.created_by;
  const numericId = Number(fallbackId);
  if (Number.isFinite(numericId) && userNames[numericId]) {
    return userNames[numericId];
  }
  return fallbackId !== undefined && fallbackId !== null ? String(fallbackId) : "—";
}

export function LedgerTable({ entries, items = [], userNames = {}, pageSize = 10 }: LedgerTableProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));

const itemNameById = new Map(items.map((item) => [item.id, item.name]));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const pagedEntries = entries.slice(start, start + pageSize);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Movement ID</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3 text-right">Qty Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pagedEntries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No stock movements recorded yet.
                </td>
              </tr>
            ) : (
              pagedEntries.map((entry) => {
                const raw = entry as unknown as Record<string, unknown>;
                const movementLabel = String(
                  raw.movementType ?? raw.type ?? raw.direction ?? ""
                );
                const rawDelta = Number(
                  raw.quantityChange ?? raw.delta ?? raw.quantity ?? 0
                );
                const normalizedType = movementLabel.trim().toUpperCase();
                const isOut = normalizedType === "OUT" || rawDelta < 0;
                const isIn = !isOut && (normalizedType === "IN" || rawDelta > 0);
                const finalType = isOut ? "OUT" : "IN";
                const absQty = Math.abs(rawDelta);
                const displayName =
                  entry.itemName || itemNameById.get(entry.itemId) || "Item";

                return (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                      {entry.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {displayName}{" "}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600">
                      {formatLedgerUser(raw, userNames)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isIn
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {finalType}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                        isOut ? "text-rose-700" : "text-emerald-700"
                      }`}
                    >
                      {isOut ? `-${absQty}` : `+${absQty}`}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 px-4 py-2.5 text-xs text-slate-600">
        <span>
          Page {currentPage} of {totalPages} ({entries.length} total)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border border-slate-300 bg-white px-3 py-1 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-md border border-slate-300 bg-white px-3 py-1 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}


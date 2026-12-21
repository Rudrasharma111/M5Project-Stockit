"use client";

import { useState } from "react";
import type { Item } from "@/types/item.types";
import type { StockLedgerEntry } from "@/types/stock-ledger.types";
import { Pagination } from "@/components/ui/Pagination";

interface LedgerTableProps {
  entries: StockLedgerEntry[];
  items?: Item[];
  userNames?: Record<number, string>;
  pageSize?: number;
}

export function LedgerTable({
  entries,
  items = [],
  userNames = {},
  pageSize = 10,
}: LedgerTableProps) {
  const [page, setPage] = useState(1);

  const itemNameById = new Map(items.map((item) => [item.id, item.name]));
  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pagedEntries = entries.slice(startIndex, startIndex + pageSize);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Movement ID</th>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3 text-right">Qty Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pagedEntries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No stock movements found.
                </td>
              </tr>
            ) : (
              pagedEntries.map((entry) => {
                const isOut = entry.type === "OUT" || entry.quantity < 0;
                const absQty = Math.abs(entry.quantity);
                const displayName =
                  entry.itemName || itemNameById.get(entry.itemId) || "Item";
                const userLabel =
                  userNames[entry.performedBy] ?? String(entry.performedBy);

                return (
                  <tr key={entry.id} className="hover:bg-slate-50">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                      {entry.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-900">
                      {displayName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isOut
                            ? "bg-rose-50 text-rose-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {isOut ? "OUT" : "IN"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                      {userLabel}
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

      <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}

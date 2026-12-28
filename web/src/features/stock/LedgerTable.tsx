"use client";

import type { StockLedgerEntry } from "@/types/types";

export function LedgerTable({ entries }: { entries: StockLedgerEntry[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Movement ID</th>
            <th className="px-4 py-3">Item</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3 text-right">Qty Change</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {entries.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                No stock movements found.
              </td>
            </tr>
          )}
          {entries.map((e) => {
            const out = e.type === "OUT";
            const color = out ? "text-rose-700" : "text-emerald-700";

            return (
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-700">{e.id}</td>
                <td className="px-4 py-3 text-slate-900">{e.itemName}</td>
                <td className={`px-4 py-3 text-xs font-semibold ${color}`}>
                  {e.type}
                </td>
                <td className="px-4 py-3 text-slate-700">{e.performedBy}</td>
                <td className={`px-4 py-3 text-right font-semibold ${color}`}>
                  {out ? "-" : "+"}
                  {e.quantity}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

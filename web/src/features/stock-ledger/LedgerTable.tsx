import { formatDate } from "@/lib/format";
import { Item } from "@/types/item.types";
import { StockLedgerEntry } from "@/types/stock-ledger.types";

export function LedgerTable({
  entries,

}: {
  entries: StockLedgerEntry[];
  items?: Item[];
}) {

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-3.5">
        <h2 className="text-base font-semibold text-slate-900">
          Movement History ({entries.length})
        </h2>
      </div>

      {entries.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500">
          No stock movements recorded yet.
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Item</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3 text-right">Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {entries.map((entry) => {
              const isIn = entry.type === "IN";
              return (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-slate-500">
                    {formatDate(entry.createdAt)}
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {entry.itemName}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isIn
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {entry.type}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums">
                    {isIn ? `+${entry.quantity}` : `-${entry.quantity}`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
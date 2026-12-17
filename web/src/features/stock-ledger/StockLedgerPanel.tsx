"use client";

import { useEffect, useState } from "react";
import { getItemsApi } from "@/features/items/itemsApi";
import {
  createStockLedgerEntryApi,
  getStockLedgerApi,
} from "@/features/stock-ledger/stockLedgerApi";
import { ApiError } from "@/lib/apiClient";
import { Item } from "@/types/item.types";
import {
  StockLedgerEntry,
  StockMovementType,
} from "@/types/stock-ledger.types";

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function StockLedgerPanel() {
  const [items, setItems] = useState<Item[]>([]);
  const [entries, setEntries] = useState<StockLedgerEntry[]>([]);
  const [filterItemId, setFilterItemId] = useState("");

  const [itemId, setItemId] = useState("");
  const [type, setType] = useState<StockMovementType>("IN");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const [itemsPage, ledgerData] = await Promise.all([
          getItemsApi(1, 50),
          getStockLedgerApi(),
        ]);
        if (!active) return;

        setItems(itemsPage.items);
        if (itemsPage.items.length > 0) {
          setItemId(String(itemsPage.items[0].id));
        }
        setEntries(ledgerData);
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof ApiError
            ? err.message
            : "Failed to load stock ledger data",
        );
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  async function refreshLedger(nextFilterId: string) {
    setIsLoading(true);
    setLoadError(null);
    try {
      const parsedId = nextFilterId ? Number(nextFilterId) : undefined;
      const [itemsPage, ledgerData] = await Promise.all([
        getItemsApi(1, 50),
        getStockLedgerApi(parsedId),
      ]);
      setItems(itemsPage.items);
      setEntries(ledgerData);
      setItemId((current) => {
        if (current || itemsPage.items.length === 0) return current;
        return String(itemsPage.items[0].id);
      });
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : "Failed to refresh stock ledger",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleFilterChange(nextValue: string) {
    setFilterItemId(nextValue);
    void refreshLedger(nextValue);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const parsedItemId = Number(itemId);
    const parsedQty = Number(quantity);

    if (!Number.isInteger(parsedItemId) || parsedItemId < 1) {
      setFormError("Please select a valid item.");
      return;
    }

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setFormError("Quantity must be a whole number of at least 1.");
      return;
    }

    const trimmedNote = note.trim();
    setIsSubmitting(true);

    try {
      const result = await createStockLedgerEntryApi({
        itemId: parsedItemId,
        type,
        quantity: parsedQty,
        ...(trimmedNote ? { note: trimmedNote } : {}),
      });

      setSuccessMessage(
        `Recorded ${result.entry.type} of ${result.entry.quantity} for ${result.entry.itemName}. Updated quantity: ${result.updatedQuantity}.`,
      );
      setItems((prev) =>
        prev.map((item) =>
          item.id === result.entry.itemId
            ? { ...item, quantity: result.updatedQuantity }
            : item,
        ),
      );
      setQuantity("1");
      setNote("");

      const parsedFilter = filterItemId ? Number(filterItemId) : undefined;
      const latestEntries = await getStockLedgerApi(parsedFilter);
      setEntries(latestEntries);
    } catch (err) {
      setFormError(
        err instanceof ApiError
          ? err.message
          : "Failed to record stock movement",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">
          Record Stock Movement
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Log manual IN or OUT stock adjustments directly via NestJS.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12"
        >
          <div className="md:col-span-4">
            <label
              htmlFor="ledger-item"
              className="block text-sm font-medium text-gray-700"
            >
              Item
            </label>
            <select
              id="ledger-item"
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              disabled={items.length === 0 || isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              {items.length === 0 ? (
                <option value="">No items available</option>
              ) : (
                items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Qty: {item.quantity})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="ledger-type"
              className="block text-sm font-medium text-gray-700"
            >
              Type
            </label>
            <select
              id="ledger-type"
              value={type}
              onChange={(e) => setType(e.target.value as StockMovementType)}
              disabled={isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              <option value="IN">IN (Add)</option>
              <option value="OUT">OUT (Deduct)</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="ledger-qty"
              className="block text-sm font-medium text-gray-700"
            >
              Quantity
            </label>
            <input
              id="ledger-qty"
              type="number"
              min={1}
              step={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="ledger-note"
              className="block text-sm font-medium text-gray-700"
            >
              Note (Optional)
            </label>
            <input
              id="ledger-note"
              type="text"
              maxLength={255}
              placeholder="e.g. Damaged stock or manual recount"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="flex items-center justify-end md:col-span-12">
            <button
              type="submit"
              disabled={isSubmitting || items.length === 0}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Recording..." : "Record Movement"}
            </button>
          </div>
        </form>

        {formError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </div>
        )}

        {successMessage && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Ledger History
            </h2>
            <p className="text-sm text-gray-500">
              Audit trail of all manual movements and received restock orders.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Filter ledger by item"
              value={filterItemId}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Items</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void refreshLedger(filterItemId)}
              disabled={isLoading}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>
        </div>

        {loadError && (
          <div className="m-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Item</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Qty</th>
                <th className="px-6 py-3">Note</th>
                <th className="px-6 py-3">User ID</th>
                <th className="px-6 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    Loading ledger entries...
                  </td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No stock movements recorded yet.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-3 font-medium text-gray-900">
                      #{entry.id}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-gray-900">
                      {entry.itemName}
                      <span className="ml-1 text-xs text-gray-400">
                        (ID {entry.itemId})
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          entry.type === "IN"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {entry.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 font-semibold text-gray-900">
                      {entry.type === "IN" ? `+${entry.quantity}` : `-${entry.quantity}`}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {entry.note || "—"}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-gray-600">
                      #{entry.performedBy}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3 text-gray-500">
                      {formatDateTime(entry.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
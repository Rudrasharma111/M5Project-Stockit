"use client";

import { useEffect, useMemo, useState } from "react";
import { getItemsApi } from "@/features/items/itemsApi";
import {
  createStockLedgerEntryApi,
  getStockLedgerApi,
} from "@/features/stock-ledger/stockLedgerApi";
import { ApiError } from "@/lib/apiClient";
import { Item } from "@/types/item.types";
import { StockLedgerEntry } from "@/types/stock-ledger.types";

const RUPEE = "\u20B9";
const EN_DASH = "\u2013";
const EM_DASH = "\u2014";

const SELL_REASONS = [
  {
    value: "Sale",
    label: "Sale",
    placeholder: "e.g. Customer name or invoice #",
  },
  {
    value: "Damaged",
    label: "Damaged",
    placeholder: "e.g. Broken during handling",
  },
  {
    value: "Lost",
    label: "Lost",
    placeholder: "e.g. Missing during count",
  },
  {
    value: "Supplier Return",
    label: "Supplier Return",
    placeholder: "e.g. Returned defective batch",
  },
] as const;

type SellReason = (typeof SELL_REASONS)[number]["value"];
type LedgerTypeFilter = "" | "OUT" | "IN";
type LedgerSort =
  | "newest"
  | "oldest"
  | "qty_desc"
  | "qty_asc"
  | "item_asc"
  | "item_desc";

function formatINR(amount: number) {
  return `${RUPEE}${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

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

  // Sell form state (OUT only)
  const [sellSearch, setSellSearch] = useState("");
  const [itemId, setItemId] = useState("");
  const [reason, setReason] = useState<SellReason>("Sale");
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  // Ledger history filter & sort state
  const [filterItemId, setFilterItemId] = useState("");
  const [ledgerTypeFilter, setLedgerTypeFilter] =
    useState<LedgerTypeFilter>("");
  const [ledgerSearch, setLedgerSearch] = useState("");
  const [ledgerSort, setLedgerSort] = useState<LedgerSort>("newest");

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
          getItemsApi(1, 100),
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
            : "Failed to load sell and ledger data",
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
        getItemsApi(1, 100),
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
          : "Failed to refresh ledger history",
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleItemFilterChange(nextValue: string) {
    setFilterItemId(nextValue);
    void refreshLedger(nextValue);
  }

  function clearLedgerFilters() {
    const hadItemFilter = Boolean(filterItemId);
    setLedgerSearch("");
    setLedgerTypeFilter("");
    setLedgerSort("newest");
    setFilterItemId("");
    if (hadItemFilter) {
      void refreshLedger("");
    }
  }

  const filteredSellItems = useMemo(() => {
    const term = sellSearch.trim().toLowerCase();
    const list = term
      ? items.filter(
          (item) =>
            item.name.toLowerCase().includes(term) ||
            item.category.toLowerCase().includes(term) ||
            item.brand.toLowerCase().includes(term) ||
            String(item.id).includes(term),
        )
      : items;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [items, sellSearch]);

  const activeItemId = filteredSellItems.some(
    (item) => String(item.id) === itemId,
  )
    ? itemId
    : filteredSellItems[0]
      ? String(filteredSellItems[0].id)
      : "";

  const selectedItem =
    filteredSellItems.find((item) => String(item.id) === activeItemId) ?? null;

  const activeReasonConfig =
    SELL_REASONS.find((opt) => opt.value === reason) ?? SELL_REASONS[0];

  const previewQty = Math.max(0, Number(quantity) || 0);
  const previewTotal = selectedItem ? selectedItem.price * previewQty : 0;

  const visibleEntries = useMemo(() => {
    const term = ledgerSearch.trim().toLowerCase();
    const filtered = entries.filter((entry) => {
      if (ledgerTypeFilter && entry.type !== ledgerTypeFilter) return false;
      if (!term) return true;
      return (
        entry.itemName.toLowerCase().includes(term) ||
        (entry.note ?? "").toLowerCase().includes(term) ||
        `#${entry.id}`.includes(term) ||
        String(entry.id).includes(term) ||
        String(entry.itemId).includes(term) ||
        String(entry.performedBy).includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (ledgerSort) {
        case "oldest": {
          const diff =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          return diff !== 0 ? diff : a.id - b.id;
        }
        case "qty_desc":
          return b.quantity - a.quantity || b.id - a.id;
        case "qty_asc":
          return a.quantity - b.quantity || b.id - a.id;
        case "item_asc":
          return a.itemName.localeCompare(b.itemName) || b.id - a.id;
        case "item_desc":
          return b.itemName.localeCompare(a.itemName) || b.id - a.id;
        case "newest":
        default: {
          const diff =
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          return diff !== 0 ? diff : b.id - a.id;
        }
      }
    });
  }, [entries, ledgerSearch, ledgerTypeFilter, ledgerSort]);

  const hasLedgerFilters = Boolean(
    ledgerSearch.trim() ||
      ledgerTypeFilter ||
      filterItemId ||
      ledgerSort !== "newest",
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const parsedItemId = Number(activeItemId);
    const parsedQty = Number(quantity);

    if (!selectedItem || !Number.isInteger(parsedItemId) || parsedItemId < 1) {
      setFormError("Please select a valid product.");
      return;
    }

    if (selectedItem.quantity <= 0) {
      setFormError(
        `"${selectedItem.name}" is out of stock. Restock it on the Restock Board first.`,
      );
      return;
    }

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setFormError("Quantity must be a whole number of at least 1.");
      return;
    }

    if (parsedQty > selectedItem.quantity) {
      setFormError(
        `Insufficient stock for "${selectedItem.name}". Available: ${selectedItem.quantity}, requested: ${parsedQty}.`,
      );
      return;
    }

    const trimmedNote = note.trim();
    const formattedNote = (
      trimmedNote ? `[${reason}] ${trimmedNote}` : reason
    ).slice(0, 255);

    setIsSubmitting(true);

    try {
      const result = await createStockLedgerEntryApi({
        itemId: parsedItemId,
        type: "OUT",
        quantity: parsedQty,
        note: formattedNote,
      });

      setSuccessMessage(
        `${reason} recorded: -${result.entry.quantity} ${result.entry.itemName}. Remaining stock: ${result.updatedQuantity}.`,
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
      setReason("Sale");

      const parsedFilter = filterItemId ? Number(filterItemId) : undefined;
      const latestEntries = await getStockLedgerApi(parsedFilter);
      setEntries(latestEntries);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Failed to record sale",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Sell / Deduct Product (OUT)
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Record outgoing stock only. To add incoming stock, receive an
              order on the Restock Board.
            </p>
          </div>
          <span className="inline-flex rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
            OUT only
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12"
        >
          <div className="md:col-span-4">
            <label
              htmlFor="sell-search"
              className="block text-sm font-medium text-gray-700"
            >
              Find Product
            </label>
            <input
              id="sell-search"
              type="search"
              value={sellSearch}
              onChange={(e) => setSellSearch(e.target.value)}
              placeholder="Search name, category, brand..."
              disabled={isSubmitting || items.length === 0}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="ledger-item"
              className="block text-sm font-medium text-gray-700"
            >
              Product
            </label>
            <select
              id="ledger-item"
              value={activeItemId}
              onChange={(e) => setItemId(e.target.value)}
              disabled={filteredSellItems.length === 0 || isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              {filteredSellItems.length === 0 ? (
                <option value="">No matching products</option>
              ) : (
                filteredSellItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Stock: {item.quantity}
                    {item.quantity === 0 ? " - Out" : ""})
                  </option>
                ))
              )}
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
              max={
                selectedItem && selectedItem.quantity > 0
                  ? selectedItem.quantity
                  : undefined
              }
              step={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={
                isSubmitting || !selectedItem || selectedItem.quantity === 0
              }
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">
              Sale Value (Auto)
            </label>
            <div className="mt-1 flex h-[38px] items-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm font-semibold text-gray-900">
              {formatINR(previewTotal)}
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="ledger-reason"
              className="block text-sm font-medium text-gray-700"
            >
              Reason
            </label>
            <select
              id="ledger-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as SellReason)}
              disabled={isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              {SELL_REASONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-6">
            <label
              htmlFor="ledger-note"
              className="block text-sm font-medium text-gray-700"
            >
              Customer / Note (Optional)
            </label>
            <input
              id="ledger-note"
              type="text"
              maxLength={230}
              placeholder={activeReasonConfig.placeholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isSubmitting}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="flex items-end justify-end md:col-span-3">
            <button
              type="submit"
              disabled={
                isSubmitting || !selectedItem || selectedItem.quantity === 0
              }
              className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? "Recording..."
                : reason === "Sale"
                  ? "Sell & Deduct"
                  : "Deduct Stock"}
            </button>
          </div>
        </form>

        {selectedItem && (
          <p className="mt-3 text-xs text-gray-500">
            Selected:{" "}
            <span className="font-medium text-gray-700">
              {selectedItem.name}
            </span>{" "}
            | Unit Price: {formatINR(selectedItem.price)} | Available:{" "}
            <span
              className={
                selectedItem.quantity === 0
                  ? "font-semibold text-red-600"
                  : "font-semibold text-gray-700"
              }
            >
              {selectedItem.quantity}
            </span>
            {selectedItem.quantity === 0
              ? " (Out of stock - restock first)"
              : ""}
          </p>
        )}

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
        <div className="space-y-3 border-b border-gray-200 px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Ledger History
              </h2>
              <p className="text-sm text-gray-500">
                {hasLedgerFilters
                  ? `Showing ${visibleEntries.length} of ${entries.length} entries`
                  : `All IN (Restock) and OUT (Sell) entries: ${entries.length}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refreshLedger(filterItemId)}
              disabled={isLoading}
              className="self-start rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
            >
              Refresh
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={ledgerSearch}
              onChange={(e) => setLedgerSearch(e.target.value)}
              placeholder="Search item, reason, note or #ID..."
              className="min-w-[220px] flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />

            <select
              aria-label="Filter ledger by type"
              value={ledgerTypeFilter}
              onChange={(e) =>
                setLedgerTypeFilter(e.target.value as LedgerTypeFilter)
              }
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Types (IN &amp; OUT)</option>
              <option value="OUT">OUT (Sold / Deducted)</option>
              <option value="IN">IN (Restocked)</option>
            </select>

            <select
              aria-label="Filter ledger by item"
              value={filterItemId}
              onChange={(e) => handleItemFilterChange(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Products</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort ledger entries"
              value={ledgerSort}
              onChange={(e) => setLedgerSort(e.target.value as LedgerSort)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="newest">Date: Newest first</option>
              <option value="oldest">Date: Oldest first</option>
              <option value="qty_desc">Qty: High to Low</option>
              <option value="qty_asc">Qty: Low to High</option>
              <option value="item_asc">{`Product: A${EN_DASH}Z`}</option>
              <option value="item_desc">{`Product: Z${EN_DASH}A`}</option>
            </select>

            {hasLedgerFilters && (
              <button
                type="button"
                onClick={clearLedgerFilters}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Clear
              </button>
            )}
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
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Qty</th>
                <th className="px-6 py-3">Reason / Note</th>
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
              ) : visibleEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    {hasLedgerFilters
                      ? "No ledger entries match your search or filter."
                      : "No stock movements recorded yet."}
                  </td>
                </tr>
              ) : (
                visibleEntries.map((entry) => (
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
                      {entry.type === "IN"
                        ? `+${entry.quantity}`
                        : `-${entry.quantity}`}
                    </td>
                    <td className="px-6 py-3 text-gray-600">
                      {entry.note || EM_DASH}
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
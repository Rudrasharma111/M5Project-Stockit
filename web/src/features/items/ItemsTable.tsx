"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { Item, ItemPayload } from "@/types/item.types";
import {
  createItemApi,
  deleteItemApi,
  getItemsApi,
  updateItemApi,
} from "./itemsApi";

const PAGE_LIMIT = 10;
const MAX_QUANTITY = 10000;

function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function ItemsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { role } = useAuth();
  const canEdit =
    role === "admin" || role === "inventory_manager" || role === "staff";
  const canDelete = role === "admin" || role === "inventory_manager";

  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Form state (used for both Add and Edit)
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadItems = useCallback(async (targetPage: number) => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getItemsApi(targetPage, PAGE_LIMIT);
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load items");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems(page);
  }, [page, loadItems]);

  function goToPage(nextPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (nextPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(nextPage));
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function openCreateForm() {
    setEditingItem(null);
    setName("");
    setQuantity("1");
    setPrice("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(item: Item) {
    setEditingItem(item);
    setName(item.name);
    setQuantity(String(item.quantity));
    setPrice(String(item.price));
    setError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingItem(null);
    setError("");
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    if (!/[a-zA-Z]/.test(trimmedName)) {
      setError(
        "Item name must include at least one letter (numbers alone are not allowed)."
      );
      return;
    }

    const parsedQty = Number(quantity);
    if (
      !Number.isInteger(parsedQty) ||
      parsedQty < 1 ||
      parsedQty > MAX_QUANTITY
    ) {
      setError(
        `Quantity must be a whole number between 1 and ${MAX_QUANTITY.toLocaleString("en-IN")}.`
      );
      return;
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Per-piece price must be greater than ₹0.");
      return;
    }

    setIsSaving(true);
    const payload: ItemPayload = {
      name: trimmedName,
      quantity: parsedQty,
      price: parsedPrice,
    };

    try {
      if (editingItem) {
        await updateItemApi(editingItem.id, payload);
      } else {
        await createItemApi(payload);
      }
      closeForm();
      await loadItems(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save item");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: Item) {
    const confirmed = window.confirm(`Delete "${item.name}"?`);
    if (!confirmed) return;

    setError("");
    try {
      await deleteItemApi(item.id);
      if (items.length === 1 && page > 1) {
        goToPage(page - 1);
      } else {
        await loadItems(page);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item");
    }
  }

  const previewQty = Math.max(0, Number(quantity) || 0);
  const previewPrice = Math.max(0, Number(price) || 0);
  const previewTotal = previewQty * previewPrice;

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Inventory Items
          </h1>
          <p className="text-sm text-gray-500">Total items: {total}</p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add Item
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {canEdit && showForm && (
        <form
          onSubmit={handleFormSubmit}
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold text-gray-900">
            {editingItem ? `Edit Item #${editingItem.id}` : "Add New Item"}
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Item Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wireless Mouse"
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Quantity (1 – {MAX_QUANTITY.toLocaleString("en-IN")})
              </label>
              <input
                type="number"
                min={1}
                max={MAX_QUANTITY}
                step={1}
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Price per Piece (₹)
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-medium text-gray-500">
                  ₹
                </span>
                <input
                  type="number"
                  min={0.01}
                  step="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="120.00"
                  className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-7 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Total Price (Auto)
              </label>
              <div className="mt-1 flex h-[38px] items-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm font-semibold text-gray-900">
                {formatINR(previewTotal)}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving
                ? "Saving..."
                : editingItem
                  ? "Update Item"
                  : "Create Item"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Loading inventory...
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No inventory items found.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Price / Piece</th>
                <th className="px-4 py-3">Total Price</th>
                {(canEdit || canDelete) && (
                  <th className="px-4 py-3 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {items.map((item) => {
                const isLowStock = item.quantity <= 5;
                const rowTotal = item.quantity * item.price;
                return (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      #{item.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {item.name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          isLowStock
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {item.quantity} {isLowStock ? "(Low)" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {formatINR(item.price)}{" "}
                      <span className="text-xs text-gray-400">/ pc</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {formatINR(rowTotal)}
                    </td>
                    {(canEdit || canDelete) && (
                      <td className="space-x-2 px-4 py-3 text-right">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditForm(item)}
                            className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
                          >
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="space-x-2">
            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => goToPage(page - 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => goToPage(page + 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
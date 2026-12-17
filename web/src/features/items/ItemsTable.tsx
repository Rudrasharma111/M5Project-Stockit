"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { Item, ItemPayload } from "@/types/item.types";
import {
  BRAND_OPTIONS,
  CATEGORY_OPTIONS,
  OTHER_OPTION,
} from "./catalogOptions";
import {
  createItemApi,
  deleteItemApi,
  getItemsApi,
  updateItemApi,
} from "./itemsApi";

const PAGE_LIMIT = 10;
const MAX_QUANTITY = 10000;
const MAX_PRICE = 99999999.99;
const MAX_CATALOG_LEN = 60;
const RUPEE = "\u20B9";
const EN_DASH = "\u2013";

function formatINR(amount: number) {
  return `${RUPEE}${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function isPresetOption(options: readonly string[], value: string): boolean {
  return options.includes(value);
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
  const [loadedPage, setLoadedPage] = useState<number | null>(null);
  const [error, setError] = useState("");
  const isLoading = loadedPage !== page;

  // Form state (used for both Add New Product and Edit Product)
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [name, setName] = useState("");
  const [categorySelect, setCategorySelect] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [brandSelect, setBrandSelect] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const loadItems = useCallback(async (targetPage: number) => {
    setError("");
    try {
      const data = await getItemsApi(targetPage, PAGE_LIMIT);
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoadedPage(targetPage);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getItemsApi(page, PAGE_LIMIT)
      .then((data) => {
        if (!active) return;
        setItems(data.items);
        setTotal(data.total);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load products");
      })
      .finally(() => {
        if (active) setLoadedPage(page);
      });

    return () => {
      active = false;
    };
  }, [page]);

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
    setCategorySelect("");
    setCustomCategory("");
    setBrandSelect("");
    setCustomBrand("");
    setQuantity("1");
    setPrice("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(item: Item) {
    const savedCategory = (item.category ?? "").trim();
    const savedBrand = (item.brand ?? "").trim();

    setEditingItem(item);
    setName(item.name);

    if (isPresetOption(CATEGORY_OPTIONS, savedCategory)) {
      setCategorySelect(savedCategory);
      setCustomCategory("");
    } else {
      setCategorySelect(OTHER_OPTION);
      setCustomCategory(savedCategory);
    }

    if (isPresetOption(BRAND_OPTIONS, savedBrand)) {
      setBrandSelect(savedBrand);
      setCustomBrand("");
    } else {
      setBrandSelect(OTHER_OPTION);
      setCustomBrand(savedBrand);
    }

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

  function resolveCatalogValue(
    selected: string,
    customValue: string,
    label: string,
  ): { value?: string; error?: string } {
    if (!selected) {
      return { error: `Please select a ${label.toLowerCase()}.` };
    }

    const finalValue =
      selected === OTHER_OPTION ? customValue.trim() : selected.trim();

    if (!finalValue) {
      return {
        error: `Please enter a custom ${label.toLowerCase()}.`,
      };
    }
    if (selected === OTHER_OPTION && finalValue.toLowerCase() === "other") {
      return {
        error: `Please enter a specific ${label.toLowerCase()} instead of 'Other'.`,
      };
    }
    if (finalValue.length > MAX_CATALOG_LEN) {
      return {
        error: `${label} must be ${MAX_CATALOG_LEN} characters or fewer.`,
      };
    }
    if (!/[a-zA-Z0-9]/.test(finalValue)) {
      return {
        error: `${label} must include at least one letter or number.`,
      };
    }

    return { value: finalValue };
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedName = name.trim();
    if (!/[a-zA-Z]/.test(trimmedName)) {
      setError(
        "Product name must include at least one letter (numbers alone are not allowed).",
      );
      return;
    }

    const resolvedCategory = resolveCatalogValue(
      categorySelect,
      customCategory,
      "Category",
    );
    if (resolvedCategory.error || !resolvedCategory.value) {
      setError(resolvedCategory.error ?? "Category is required.");
      return;
    }

    const resolvedBrand = resolveCatalogValue(
      brandSelect,
      customBrand,
      "Brand",
    );
    if (resolvedBrand.error || !resolvedBrand.value) {
      setError(resolvedBrand.error ?? "Brand is required.");
      return;
    }

    const parsedQty = Number(quantity);
    if (
      !Number.isInteger(parsedQty) ||
      parsedQty < 1 ||
      parsedQty > MAX_QUANTITY
    ) {
      setError(
        `Quantity must be a whole number between 1 and ${MAX_QUANTITY.toLocaleString("en-IN")}.`,
      );
      return;
    }

    const parsedPrice = Number(price);
    if (
      Number.isNaN(parsedPrice) ||
      parsedPrice < 0.01 ||
      parsedPrice > MAX_PRICE
    ) {
      setError(
        `Per-piece price must be between ${RUPEE}0.01 and ${formatINR(MAX_PRICE)}.`,
      );
      return;
    }

    setIsSaving(true);
    const payload: ItemPayload = {
      name: trimmedName,
      category: resolvedCategory.value,
      brand: resolvedBrand.value,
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
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(item: Item) {
    const confirmed = window.confirm(`Delete product "${item.name}"?`);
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
      setError(err instanceof Error ? err.message : "Failed to delete product");
    }
  }

  const previewQty = Math.max(0, Number(quantity) || 0);
  const previewPrice = Math.max(0, Number(price) || 0);
  const previewTotal = previewQty * previewPrice;

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Product Inventory
          </h1>
          <p className="text-sm text-gray-500">Total products: {total}</p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add New Product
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
            {editingItem
              ? `Edit Product #${editingItem.id}`
              : "Add New Product"}
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wireless Mouse"
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={categorySelect}
                onChange={(e) => {
                  const next = e.target.value;
                  setCategorySelect(next);
                  if (next !== OTHER_OPTION) {
                    setCustomCategory("");
                  }
                }}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select category</option>
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                <option value={OTHER_OPTION}>Other</option>
              </select>
              {categorySelect === OTHER_OPTION && (
                <input
                  type="text"
                  required
                  maxLength={MAX_CATALOG_LEN}
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter custom category"
                  className="mt-2 w-full rounded-lg border border-blue-300 bg-blue-50/40 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Brand <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={brandSelect}
                onChange={(e) => {
                  const next = e.target.value;
                  setBrandSelect(next);
                  if (next !== OTHER_OPTION) {
                    setCustomBrand("");
                  }
                }}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">Select brand</option>
                {BRAND_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                <option value={OTHER_OPTION}>Other</option>
              </select>
              {brandSelect === OTHER_OPTION && (
                <input
                  type="text"
                  required
                  maxLength={MAX_CATALOG_LEN}
                  value={customBrand}
                  onChange={(e) => setCustomBrand(e.target.value)}
                  placeholder="Enter custom brand"
                  className="mt-2 w-full rounded-lg border border-blue-300 bg-blue-50/40 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-600 focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Quantity (1 {EN_DASH} {MAX_QUANTITY.toLocaleString("en-IN")}){" "}
                <span className="text-red-500">*</span>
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
                Price per Piece ({RUPEE}){" "}
                <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-medium text-gray-500">
                  {RUPEE}
                </span>
                <input
                  type="number"
                  min={0.01}
                  max={MAX_PRICE}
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
                  ? "Update Product"
                  : "Create Product"}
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
            No products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 text-xs font-medium uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Brand</th>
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
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{item.brand}</td>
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
                        <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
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
          </div>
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
"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { inputClass } from "@/components/ui/Field";
import { useAuth } from "@/features/auth/AuthContext";
import { ItemForm } from "@/features/items/ItemForm";
import { ItemsList } from "@/features/items/ItemsList";
import { deleteItemApi, getItemsApi } from "@/features/items/itemsApi";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";

const PAGE_LIMIT = 10;

export function ItemsTable() {
  const { role } = useAuth();
  const canEdit = role === "admin" || role === "inventory_manager" || role === "staff";
  const canEditQuantity = role === "admin" || role === "inventory_manager";
  const canDelete = role === "admin" || role === "inventory_manager";

  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getItemsApi(page, PAGE_LIMIT, { search })
      .then((data) => {
        if (!active) return;
        setItems(data.items);
        setTotal(data.total);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Failed to load items"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, refreshKey]);

  async function handleDelete(item: Item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    setDeletingId(item.id);
    setError(null);
    setSuccess(null);
    try {
      await deleteItemApi(item.id);
      setSuccess(`Deleted "${item.name}".`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete item"));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search items by name, brand, or category..."
          className={`${inputClass} max-w-sm`}
        />
        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setShowForm((prev) => !prev);
            }}
            className="rounded-lg bg-[#0F3D3E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0A2E2F]"
          >
            {showForm && !editingItem ? "Close Form" : "+ Add Item"}
          </button>
        )}
      </div>

      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      {canEdit && showForm && (
        <ItemForm existingItems={items}
          key={editingItem?.id ?? "new"}
          editingItem={editingItem}
          canEditQuantity={canEditQuantity}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
          onSaved={(msg) => {
            setShowForm(false);
            setEditingItem(null);
            setSuccess(msg);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 animate-pulse">
          Loading items...
        </div>
      ) : (
        <ItemsList
          items={items}
          page={page}
          limit={PAGE_LIMIT}
          total={total}
          canEdit={canEdit}
          canDelete={canDelete}
          deletingId={deletingId}
          onPageChange={setPage}
          onEdit={(item) => {
            setEditingItem(item);
            setShowForm(true);
          }}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
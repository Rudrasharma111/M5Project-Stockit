"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { useAuth } from "@/features/auth/AuthContext";
import { ItemForm } from "@/features/items/ItemForm";
import { deleteItemApi, getItemsApi } from "@/features/items/itemsApi";
import { ItemsList } from "@/features/items/ItemsList";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";

const PAGE_LIMIT = 10;

export function ItemsTable() {
  const { role } = useAuth();

  // Permissions
  const canEdit = role === "admin" || role === "inventory_manager" || role === "staff";
  const canEditQuantity = role === "admin" || role === "inventory_manager";
  const canDelete = role === "admin" || role === "inventory_manager";

  // Data
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");

  // UI Status
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form & Delete
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 1. Load items from backend
  async function loadItems() {
    try {
      const data = await getItemsApi(page, PAGE_LIMIT, { search });
      setItems(data.items);
      setTotal(data.total);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load items"));
    } finally {
      setLoading(false);
    }
  }

  // Run whenever page or search changes
  useEffect(() => {
    loadItems();
  }, [page, search]);

  // 2. Delete an item
  async function handleDelete(item: Item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;

    setDeletingId(item.id);
    setError(null);
    setSuccess(null);

    try {
      await deleteItemApi(item.id);
      setSuccess(`Deleted "${item.name}".`);
      loadItems(); // Reload list directly
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete item"));
    } finally {
      setDeletingId(null);
    }
  }

  // 3. Helper actions
  function closeForm() {
    setShowForm(false);
    setEditingItem(null);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleToggleAddForm() {
    setEditingItem(null);
    setShowForm(!showForm);
  }

  return (
    <div className="animate-fade-up space-y-4">
      {/* Search + Add Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search items by name or category..."
          className={`${inputClass} max-w-sm`}
        />
        {canEdit && (
          <Button type="button" variant="primary" onClick={handleToggleAddForm}>
            {showForm && !editingItem ? "Close Form" : "+ Add Item"}
          </Button>
        )}
      </div>

      {/* Alerts */}
      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      {/* Add / Edit Form */}
      {canEdit && showForm && (
        <ItemForm
          key={editingItem?.id ?? "new"}
          existingItems={items}
          editingItem={editingItem}
          canEditQuantity={canEditQuantity}
          onCancel={closeForm}
          onSaved={(msg) => {
            closeForm();
            setSuccess(msg);
            loadItems(); // Reload list directly
          }}
        />
      )}

      {/* Table or Loading */}
      {loading ? (
        <SurfaceCard className="animate-pulse p-8 text-center text-sm text-slate-500">
          Loading items...
        </SurfaceCard>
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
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

// Items fetched per page from FastAPI (:8000)
const PAGE_LIMIT = 10;

// Container component for items CRUD, search, pagination, and role-based UI
export function ItemsTable() {
  const { role } = useAuth();

  // Role permissions (staff can edit details, not quantity or delete)
  const canEdit = role === "admin" || role === "inventory_manager" || role === "staff";
  const canEditQuantity = role === "admin" || role === "inventory_manager";
  const canDelete = role === "admin" || role === "inventory_manager";

  // Paginated items list and query state
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  // Loading and feedback alerts
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Add/edit form and active delete row tracking
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch current page/search results from backend
  async function loadItems() {
    try {
      const data = await getItemsApi(page, PAGE_LIMIT, search);
      setItems(data.items);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load items"));
    } finally {
      setLoading(false);
    }
  }

  // Reload items whenever page or search changes
  useEffect(() => {
    loadItems();
  }, [page, search]);

  // Confirm and delete an item, then refresh the list
  async function handleDelete(item: Item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return;

    setDeletingId(item.id);
    setError(null);
    setSuccess(null);

    try {
      await deleteItemApi(item.id);
      setSuccess(`Deleted "${item.name}".`);
      loadItems();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete item"));
    } finally {
      setDeletingId(null);
    }
  }

  // Reset form visibility and editing target
  function closeForm() {
    setShowForm(false);
    setEditingItem(null);
  }

  // Reset to page 1 on new search so results aren't out of range
  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  // Toggle the "Add Item" form (clears any active edit item)
  function handleToggleAddForm() {
    setEditingItem(null);
    setShowForm(!showForm);
  }

  return (
    <div className="animate-fade-up space-y-4">
      {/* Search bar and add-item toggle */}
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

      {/* Error and success banners */}
      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      {/* Inline add/edit form (key forces clean state reset per item) */}
      {canEdit && showForm && (
        <ItemForm
          key={editingItem?.id ?? "new"}
          editingItem={editingItem}
          canEditQuantity={canEditQuantity}
          onCancel={closeForm}
          onSaved={(msg) => {
            closeForm();
            setSuccess(msg);
            loadItems();
          }}
        />
      )}

      {/* Initial loading skeleton or items table */}
      {loading ? (
        <SurfaceCard className="animate-pulse p-8 text-center text-sm text-slate-500">
          Loading items...
        </SurfaceCard>
      ) : (
        <ItemsList
          items={items}
          page={page}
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
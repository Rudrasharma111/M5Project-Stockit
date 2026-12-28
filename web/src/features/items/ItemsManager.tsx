"use client";
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { inputClass } from "@/components/ui/Field";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { useAuth } from "@/features/auth/AuthContext";
import { ItemForm } from "@/features/items/ItemForm";
import { ItemsTable } from "@/features/items/ItemsTable";
import { getErrorMessage } from "@/lib/format";
import { canManageStock, Item } from "@/types/types";
import { deleteItemApi, getItemsApi } from "./itemsApi";

const PAGE_LIMIT = 10;

export function ItemsManager() {
  const { role } = useAuth();

  const canEdit = role !== null && role !== "pending";
  const canManage = canManageStock(role);

  //             STATE
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [hasNext, setHasNext] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    getItemsApi(page, PAGE_LIMIT, search)
      .then((data) => {
        setItems(data.items);
        setHasNext(page * PAGE_LIMIT < data.total);
        setError(null);
      })
      .catch((err) => setError(getErrorMessage(err, "Failed to load items")))
      .finally(() => setLoading(false));
  }, [page, search, reloadCount]);

  function loadItems() {
    setReloadCount((count) => count + 1);
  }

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

  function handleToggleAddForm() {
    setEditingItem(null);
    setShowForm(!showForm);
  }

  function openEditForm(item: Item) {
    setEditingItem(item);
    setShowForm(true);
  }

  function handleSaved(message: string) {
    closeForm();
    setSuccess(message);
    loadItems();
  }

  //              UI (JSX) 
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

      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      {/* Inline add/edit form (key forces clean state reset per item) */}
      
      {canEdit && showForm && (
        <ItemForm
          key={editingItem?.id ?? "new"}
          editingItem={editingItem}
          canEditQuantity={canManage}
          onCancel={closeForm}
          onSaved={handleSaved}
        />
      )}

      {/* Initial loading skeleton or items table */}
      {loading ? (
        <SurfaceCard className="animate-pulse p-8 text-center text-sm text-slate-500">
          Loading items...
        </SurfaceCard>
      ) : (
        <ItemsTable
          items={items}
          page={page}
          hasNext={hasNext}
          canEdit={canEdit}
          canDelete={canManage}
          deletingId={deletingId}
          onPageChange={setPage}
          onEdit={openEditForm}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

"use client";

import { DragEvent, useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { useAuth } from "@/features/auth/AuthContext";
import { getItemsApi } from "@/features/items/itemsApi";
import { RestockColumn } from "@/features/restock-orders/RestockColumn";
import { RestockForm } from "@/features/restock-orders/RestockForm";
import {
  deleteRestockOrderApi,
  getRestockOrdersApi,
  updateRestockStatusApi,
} from "@/features/restock-orders/restockOrdersApi";
import { trackEvent } from "@/lib/analytics";
import { getErrorMessage } from "@/lib/format";
import { Item } from "@/types/item.types";
import { RestockOrder, RestockStatus } from "@/types/restock-order.types";

const COLUMNS: { status: RestockStatus; title: string }[] = [
  { status: "REQUESTED", title: "Requested" },
  { status: "APPROVED", title: "Approved" },
  { status: "ORDERED", title: "Ordered" },
  { status: "RECEIVED", title: "Received" },
];

const ALLOWED_TRANSITIONS: Record<RestockStatus, RestockStatus[]> = {
  REQUESTED: ["APPROVED"],
  APPROVED: ["REQUESTED", "ORDERED"],
  ORDERED: ["APPROVED", "RECEIVED"],
  RECEIVED: [],
};

export function RestockBoard() {
  const { role } = useAuth();
  const canCreate = role === "admin" || role === "inventory_manager" || role === "staff";
  const canMove = role === "admin" || role === "inventory_manager";
  const canDelete = role === "admin" || role === "inventory_manager";

  const [items, setItems] = useState<Item[]>([]);
  const [orders, setOrders] = useState<RestockOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [draggedOrderId, setDraggedOrderId] = useState<number | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<RestockStatus | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getItemsApi(1, 100), getRestockOrdersApi()])
      .then(([itemsRes, ordersRes]) => {
        if (!active) return;
        setItems(itemsRes.items);
        setOrders(ordersRes);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Failed to load restock board"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleMove(order: RestockOrder, targetStatus: RestockStatus) {
    if (!canMove || order.status === targetStatus) return;
    if (!ALLOWED_TRANSITIONS[order.status].includes(targetStatus)) {
      setError(`Invalid move: cannot jump order #${order.id} from ${order.status} to ${targetStatus}.`);
      return;
    }

    setBusyOrderId(order.id);
    setError(null);
    setSuccess(null);
    try {
      const res = await updateRestockStatusApi(order.id, { status: targetStatus });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? res.order : o)));
      if (res.stockUpdated && res.updatedQuantity !== null) {
        setItems((prev) =>
          prev.map((i) => (i.id === order.itemId ? { ...i, quantity: res.updatedQuantity! } : i)),
        );
      }
      trackEvent("restock_status_updated", { status: targetStatus });
      setSuccess(`Order #${order.id} moved to ${targetStatus}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update order status"));
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleDelete(order: RestockOrder) {
    if (!canDelete || order.status === "RECEIVED") return;
    if (!window.confirm(`Delete restock order #${order.id}?`)) return;
    setBusyOrderId(order.id);
    setError(null);
    setSuccess(null);
    try {
      await deleteRestockOrderApi(order.id);
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      setSuccess(`Deleted order #${order.id}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete order"));
    } finally {
      setBusyOrderId(null);
    }
  }

  function handleDragStart(e: DragEvent<HTMLDivElement>, order: RestockOrder) {
    if (!canMove || order.status === "RECEIVED" || busyOrderId === order.id) return;
    e.dataTransfer.effectAllowed = "move";
    setDraggedOrderId(order.id);
  }

  function handleDragOver(e: DragEvent<HTMLDivElement>, status: RestockStatus) {
    if (!canMove || draggedOrderId === null) return;
    const dragged = orders.find((o) => o.id === draggedOrderId);
    if (!dragged || !ALLOWED_TRANSITIONS[dragged.status].includes(status)) return;
    e.preventDefault();
    setDragOverStatus(status);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>, status: RestockStatus) {
    e.preventDefault();
    const dragged = orders.find((o) => o.id === draggedOrderId);
    setDraggedOrderId(null);
    setDragOverStatus(null);
    if (dragged) handleMove(dragged, status);
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 animate-pulse">
        Loading restock board...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      {canCreate && (
        <RestockForm
          items={items}
          onCreated={(order) => {
            setOrders((prev) => [order, ...prev]);
            setSuccess(`Created restock request #${order.id}.`);
          }}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => (
          <RestockColumn
            key={col.status}
            status={col.status}
            title={col.title}
            orders={orders.filter((o) => o.status === col.status)}
            canMove={canMove}
            canDelete={canDelete}
            busyOrderId={busyOrderId}
            isDropTarget={dragOverStatus === col.status}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragLeave={() => setDragOverStatus(null)}
            onDrop={handleDrop}
            onDragEnd={() => {
              setDraggedOrderId(null);
              setDragOverStatus(null);
            }}
            onMove={handleMove}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </div>
  );
}
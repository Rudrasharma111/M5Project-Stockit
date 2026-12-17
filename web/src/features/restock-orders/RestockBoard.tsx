"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import { getItemsApi } from "@/features/items/itemsApi";
import {
  createRestockOrderApi,
  deleteRestockOrderApi,
  getRestockOrdersApi,
  updateRestockStatusApi,
} from "@/features/restock-orders/restockOrdersApi";
import { ApiError } from "@/lib/apiClient";
import { Item } from "@/types/item.types";
import { RestockOrder, RestockStatus } from "@/types/restock-order.types";

const EN_DASH = "\u2013";
const ARROW_LEFT = "\u2190";
const ARROW_RIGHT = "\u2192";
const MID_DOT = "\u00B7";

type OrderSort =
  | "newest"
  | "oldest"
  | "qty_desc"
  | "qty_asc"
  | "item_asc"
  | "item_desc";

const COLUMNS: {
  status: RestockStatus;
  title: string;
  subtitle: string;
  headerClass: string;
  badgeClass: string;
}[] = [
  {
    status: "REQUESTED",
    title: "Requested",
    subtitle: "Waiting for review",
    headerClass: "border-gray-200 bg-gray-50",
    badgeClass: "bg-gray-200 text-gray-800",
  },
  {
    status: "APPROVED",
    title: "Approved",
    subtitle: "Ready to place order",
    headerClass: "border-blue-200 bg-blue-50",
    badgeClass: "bg-blue-100 text-blue-800",
  },
  {
    status: "ORDERED",
    title: "Ordered",
    subtitle: "Waiting for delivery",
    headerClass: "border-amber-200 bg-amber-50",
    badgeClass: "bg-amber-100 text-amber-800",
  },
  {
    status: "RECEIVED",
    title: "Received",
    subtitle: "Stock added & locked",
    headerClass: "border-green-200 bg-green-50",
    badgeClass: "bg-green-100 text-green-800",
  },
];

const ALLOWED_TRANSITIONS: Record<RestockStatus, RestockStatus[]> = {
  REQUESTED: ["APPROVED"],
  APPROVED: ["REQUESTED", "ORDERED"],
  ORDERED: ["APPROVED", "RECEIVED"],
  RECEIVED: [],
};

const PREV_STATUS: Partial<Record<RestockStatus, RestockStatus>> = {
  APPROVED: "REQUESTED",
  ORDERED: "APPROVED",
};

const NEXT_STATUS: Partial<Record<RestockStatus, RestockStatus>> = {
  REQUESTED: "APPROVED",
  APPROVED: "ORDERED",
  ORDERED: "RECEIVED",
};

const NEXT_LABELS: Partial<Record<RestockStatus, string>> = {
  REQUESTED: `Approve ${ARROW_RIGHT}`,
  APPROVED: `Mark Ordered ${ARROW_RIGHT}`,
  ORDERED: `Receive (+Stock) ${ARROW_RIGHT}`,
};

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function RestockBoard() {
  const { role } = useAuth();
  const canMove =
    role === "admin" || role === "inventory_manager" || role === "staff";
  const canDelete = role === "admin" || role === "inventory_manager";

  const [items, setItems] = useState<Item[]>([]);
  const [orders, setOrders] = useState<RestockOrder[]>([]);

  // Create form state
  const [itemSearch, setItemSearch] = useState("");
  const [itemId, setItemId] = useState("");
  const [requestedQty, setRequestedQty] = useState("10");
  const [supplierName, setSupplierName] = useState("");
  const [note, setNote] = useState("");

  // Board search, filter & sort state
  const [boardSearch, setBoardSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<"" | RestockStatus>("");
  const [orderSort, setOrderSort] = useState<OrderSort>("newest");

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [draggedOrderId, setDraggedOrderId] = useState<number | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<RestockStatus | null>(
    null,
  );

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const [itemsPage, ordersData] = await Promise.all([
          getItemsApi(1, 100),
          getRestockOrdersApi(),
        ]);
        if (!active) return;

        setItems(itemsPage.items);
        if (itemsPage.items.length > 0) {
          setItemId(String(itemsPage.items[0].id));
        }
        setOrders(ordersData);
      } catch (err) {
        if (!active) return;
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : "Failed to load restock board data",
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

  async function refreshBoard() {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [itemsPage, ordersData] = await Promise.all([
        getItemsApi(1, 100),
        getRestockOrdersApi(),
      ]);
      setItems(itemsPage.items);
      setOrders(ordersData);
      setItemId((current) => {
        if (current || itemsPage.items.length === 0) return current;
        return String(itemsPage.items[0].id);
      });
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Failed to refresh restock board",
      );
    } finally {
      setIsLoading(false);
    }
  }

  const filteredFormItems = useMemo(() => {
    const term = itemSearch.trim().toLowerCase();
    const list = term
      ? items.filter(
          (item) =>
            item.name.toLowerCase().includes(term) ||
            item.category.toLowerCase().includes(term) ||
            item.brand.toLowerCase().includes(term) ||
            String(item.id).includes(term),
        )
      : items;
    return [...list].sort(
      (a, b) => a.quantity - b.quantity || a.name.localeCompare(b.name),
    );
  }, [items, itemSearch]);

  const activeItemId = filteredFormItems.some(
    (item) => String(item.id) === itemId,
  )
    ? itemId
    : filteredFormItems[0]
      ? String(filteredFormItems[0].id)
      : "";

  const visibleOrders = useMemo(() => {
    const term = boardSearch.trim().toLowerCase();
    const filtered = orders.filter((order) => {
      if (stageFilter && order.status !== stageFilter) return false;
      if (!term) return true;
      return (
        order.itemName.toLowerCase().includes(term) ||
        (order.supplierName ?? "").toLowerCase().includes(term) ||
        (order.note ?? "").toLowerCase().includes(term) ||
        `#${order.id}`.includes(term) ||
        String(order.id).includes(term) ||
        String(order.itemId).includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (orderSort) {
        case "oldest": {
          const diff =
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          return diff !== 0 ? diff : a.id - b.id;
        }
        case "qty_desc":
          return b.requestedQty - a.requestedQty || b.id - a.id;
        case "qty_asc":
          return a.requestedQty - b.requestedQty || b.id - a.id;
        case "item_asc":
          return a.itemName.localeCompare(b.itemName) || b.id - a.id;
        case "item_desc":
          return b.itemName.localeCompare(a.itemName) || b.id - a.id;
        case "newest":
        default: {
          const diff =
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          return diff !== 0 ? diff : b.id - a.id;
        }
      }
    });
  }, [orders, boardSearch, stageFilter, orderSort]);

  const hasBoardFilters = Boolean(
    boardSearch.trim() || stageFilter || orderSort !== "newest",
  );

  const visibleColumns = stageFilter
    ? COLUMNS.filter((column) => column.status === stageFilter)
    : COLUMNS;

  function clearBoardFilters() {
    setBoardSearch("");
    setStageFilter("");
    setOrderSort("newest");
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsedItemId = Number(activeItemId);
    const parsedQty = Number(requestedQty);

    if (!Number.isInteger(parsedItemId) || parsedItemId < 1) {
      setErrorMessage("Please select a valid product.");
      return;
    }

    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setErrorMessage("Requested quantity must be a whole number of at least 1.");
      return;
    }

    const trimmedSupplier = supplierName.trim();
    const trimmedNote = note.trim();
    setIsSubmitting(true);

    try {
      const created = await createRestockOrderApi({
        itemId: parsedItemId,
        requestedQty: parsedQty,
        ...(trimmedSupplier ? { supplierName: trimmedSupplier } : {}),
        ...(trimmedNote ? { note: trimmedNote } : {}),
      });

      setOrders((prev) => [created, ...prev]);
      setRequestedQty("10");
      setSupplierName("");
      setNote("");
      setSuccessMessage(
        `Created restock order #${created.id} for ${created.itemName} (Qty: ${created.requestedQty}).`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Failed to create restock order",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function moveOrder(order: RestockOrder, targetStatus: RestockStatus) {
    if (!canMove || order.status === targetStatus) return;

    const allowed = ALLOWED_TRANSITIONS[order.status];
    if (!allowed.includes(targetStatus)) {
      setErrorMessage(
        `Invalid move: cannot jump order #${order.id} directly from ${order.status} to ${targetStatus}.`,
      );
      setSuccessMessage(null);
      return;
    }

    setBusyOrderId(order.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const result = await updateRestockStatusApi(order.id, {
        status: targetStatus,
      });

      setOrders((prev) =>
        prev.map((current) =>
          current.id === result.order.id ? result.order : current,
        ),
      );

      if (result.stockUpdated && result.updatedQuantity !== null) {
        const nextQty = result.updatedQuantity;
        setItems((prev) =>
          prev.map((item) =>
            item.id === result.order.itemId
              ? { ...item, quantity: nextQty }
              : item,
          ),
        );
        setSuccessMessage(
          `Order #${result.order.id} received! ${result.order.itemName} stock updated to ${nextQty} and logged as IN in Sell & Ledger.`,
        );
      } else {
        setSuccessMessage(
          `Order #${result.order.id} moved from ${order.status} to ${result.order.status}.`,
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Failed to update restock order status",
      );
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleDelete(order: RestockOrder) {
    if (!canDelete || order.status === "RECEIVED") return;

    const confirmed = window.confirm(
      `Delete restock order #${order.id} (${order.itemName}, Qty ${order.requestedQty})?`,
    );
    if (!confirmed) return;

    setBusyOrderId(order.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await deleteRestockOrderApi(order.id);
      setOrders((prev) => prev.filter((item) => item.id !== order.id));
      setSuccessMessage(`Deleted restock order #${order.id}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Failed to delete restock order",
      );
    } finally {
      setBusyOrderId(null);
    }
  }

  function handleDragStart(
    e: React.DragEvent<HTMLDivElement>,
    order: RestockOrder,
  ) {
    if (!canMove || order.status === "RECEIVED" || busyOrderId === order.id) {
      e.preventDefault();
      return;
    }
    setDraggedOrderId(order.id);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(order.id));
  }

  function handleDragOver(
    e: React.DragEvent<HTMLDivElement>,
    targetStatus: RestockStatus,
  ) {
    if (!canMove || draggedOrderId === null) return;
    e.preventDefault();
    if (dragOverStatus !== targetStatus) {
      setDragOverStatus(targetStatus);
    }
  }

  function handleDragEnd() {
    setDraggedOrderId(null);
    setDragOverStatus(null);
  }

  function handleDrop(
    e: React.DragEvent<HTMLDivElement>,
    targetStatus: RestockStatus,
  ) {
    e.preventDefault();
    const fallbackId = Number(e.dataTransfer.getData("text/plain"));
    const resolvedId = draggedOrderId !== null ? draggedOrderId : fallbackId;

    setDraggedOrderId(null);
    setDragOverStatus(null);

    const draggedOrder = orders.find((o) => o.id === resolvedId);
    if (!draggedOrder || draggedOrder.status === targetStatus) return;

    void moveOrder(draggedOrder, targetStatus);
  }

  const draggedOrder =
    draggedOrderId !== null
      ? orders.find((order) => order.id === draggedOrderId) ?? null
      : null;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              New Restock Request (IN)
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Create a card in Requested, then drag or advance it to Received to
              add stock and log an IN entry.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refreshBoard()}
            disabled={isLoading}
            className="self-start rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
          >
            Refresh Board
          </button>
        </div>

        <form
          onSubmit={handleCreate}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12"
        >
          <div className="md:col-span-3">
            <label
              htmlFor="restock-item-search"
              className="block text-sm font-medium text-gray-700"
            >
              Find Product
            </label>
            <input
              id="restock-item-search"
              type="search"
              placeholder="Search name, brand..."
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
              disabled={items.length === 0 || isSubmitting || !canMove}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="restock-item"
              className="block text-sm font-medium text-gray-700"
            >
              Product (Low stock first)
            </label>
            <select
              id="restock-item"
              value={activeItemId}
              onChange={(e) => setItemId(e.target.value)}
              disabled={filteredFormItems.length === 0 || isSubmitting || !canMove}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            >
              {filteredFormItems.length === 0 ? (
                <option value="">No matching products</option>
              ) : (
                filteredFormItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Qty: {item.quantity}
                    {item.quantity <= 5 ? " - Low" : ""})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="restock-qty"
              className="block text-sm font-medium text-gray-700"
            >
              Requested Qty
            </label>
            <input
              id="restock-qty"
              type="number"
              min={1}
              step={1}
              required
              value={requestedQty}
              onChange={(e) => setRequestedQty(e.target.value)}
              disabled={isSubmitting || !canMove}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="restock-supplier"
              className="block text-sm font-medium text-gray-700"
            >
              Supplier (Optional)
            </label>
            <input
              id="restock-supplier"
              type="text"
              maxLength={120}
              placeholder="e.g. Acme Supply"
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              disabled={isSubmitting || !canMove}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="md:col-span-9">
            <label
              htmlFor="restock-note"
              className="block text-sm font-medium text-gray-700"
            >
              Note (Optional)
            </label>
            <input
              id="restock-note"
              type="text"
              maxLength={255}
              placeholder="e.g. Low stock alert"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={isSubmitting || !canMove}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
            />
          </div>

          <div className="flex items-end justify-end md:col-span-3">
            <button
              type="submit"
              disabled={isSubmitting || !activeItemId || !canMove}
              className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Creating..." : "Create Restock Order"}
            </button>
          </div>
        </form>

        {errorMessage && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {successMessage}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <input
          type="search"
          value={boardSearch}
          onChange={(e) => setBoardSearch(e.target.value)}
          placeholder="Search order #, product, supplier or note..."
          className="min-w-[220px] flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />

        <select
          aria-label="Filter restock orders by stage"
          value={stageFilter}
          onChange={(e) =>
            setStageFilter(e.target.value as "" | RestockStatus)
          }
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">All Stages</option>
          {COLUMNS.map((column) => (
            <option key={column.status} value={column.status}>
              {column.title}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort restock orders"
          value={orderSort}
          onChange={(e) => setOrderSort(e.target.value as OrderSort)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="newest">Updated: Newest first</option>
          <option value="oldest">Updated: Oldest first</option>
          <option value="qty_desc">Qty: High to Low</option>
          <option value="qty_asc">Qty: Low to High</option>
          <option value="item_asc">{`Product: A${EN_DASH}Z`}</option>
          <option value="item_desc">{`Product: Z${EN_DASH}A`}</option>
        </select>

        {hasBoardFilters && (
          <>
            <span className="text-xs text-gray-500">
              {visibleOrders.length} / {orders.length} shown
            </span>
            <button
              type="button"
              onClick={clearBoardFilters}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Clear
            </button>
          </>
        )}
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center text-sm text-gray-500 shadow-sm">
          Loading restock board...
        </div>
      ) : (
        <div
          className={
            stageFilter
              ? "grid max-w-xl grid-cols-1 gap-4"
              : "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
          }
        >
          {visibleColumns.map((column) => {
            const columnOrders = visibleOrders.filter(
              (order) => order.status === column.status,
            );
            const isValidDropTarget =
              draggedOrder !== null &&
              ALLOWED_TRANSITIONS[draggedOrder.status].includes(column.status);
            const isHovered = dragOverStatus === column.status;

            let ringClass = "border-gray-200 bg-gray-50/70";
            if (isHovered && isValidDropTarget) {
              ringClass = "border-blue-500 bg-blue-50/60 ring-2 ring-blue-200";
            } else if (isHovered && draggedOrder !== null) {
              ringClass = "border-red-300 bg-red-50/50";
            } else if (isValidDropTarget) {
              ringClass = "border-dashed border-blue-400 bg-blue-50/30";
            }

            return (
              <div
                key={column.status}
                onDragOver={(e) => handleDragOver(e, column.status)}
                onDrop={(e) => handleDrop(e, column.status)}
                className={`flex min-h-80 flex-col rounded-xl border transition-colors ${ringClass}`}
              >
                <div
                  className={`flex items-start justify-between rounded-t-xl border-b px-4 py-3 ${column.headerClass}`}
                >
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      {column.title}
                    </h3>
                    <p className="text-xs text-gray-500">{column.subtitle}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${column.badgeClass}`}
                  >
                    {columnOrders.length}
                  </span>
                </div>

                <div className="flex-1 space-y-3 p-3">
                  {columnOrders.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-300 px-3 py-6 text-center text-xs text-gray-400">
                      {hasBoardFilters
                        ? `No matching orders in ${column.title}`
                        : `No orders in ${column.title}`}
                    </div>
                  ) : (
                    columnOrders.map((order) => {
                      const prevStatus = PREV_STATUS[order.status];
                      const nextStatus = NEXT_STATUS[order.status];
                      const isLocked = order.status === "RECEIVED";
                      const isBusy = busyOrderId === order.id;

                      return (
                        <div
                          key={order.id}
                          draggable={canMove && !isLocked && !isBusy}
                          onDragStart={(e) => handleDragStart(e, order)}
                          onDragEnd={handleDragEnd}
                          className={`rounded-lg border border-gray-200 bg-white p-3.5 shadow-sm transition-all ${
                            canMove && !isLocked
                              ? "cursor-grab active:cursor-grabbing hover:border-blue-300"
                              : ""
                          } ${draggedOrderId === order.id ? "opacity-50" : ""} ${
                            isBusy ? "pointer-events-none opacity-60" : ""
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xs font-medium text-gray-400">
                                #{order.id}
                              </span>
                              <h4 className="text-sm font-semibold text-gray-900">
                                {order.itemName}
                              </h4>
                            </div>

                            <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                              +{order.requestedQty}
                            </span>
                          </div>

                          <div className="mt-2 space-y-1 text-xs text-gray-600">
                            {order.supplierName && (
                              <p>
                                <span className="font-medium text-gray-700">
                                  Supplier:
                                </span>{" "}
                                {order.supplierName}
                              </p>
                            )}
                            {order.note && (
                              <p className="text-gray-500">{order.note}</p>
                            )}
                            <p className="text-[11px] text-gray-400">
                              Item ID {order.itemId} {MID_DOT}{" "}
                              {formatDateTime(order.updatedAt)}
                            </p>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5">
                            {isLocked ? (
                              <span className="inline-flex rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                                Locked {MID_DOT} Restocked
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {canMove && prevStatus && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void moveOrder(order, prevStatus)
                                    }
                                    className="rounded border border-gray-300 bg-white px-2 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
                                  >
                                    {`${ARROW_LEFT} Back`}
                                  </button>
                                )}

                                {canMove && nextStatus && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      void moveOrder(order, nextStatus)
                                    }
                                    className={`rounded px-2 py-1 text-[11px] font-medium text-white ${
                                      nextStatus === "RECEIVED"
                                        ? "bg-green-600 hover:bg-green-700"
                                        : "bg-blue-600 hover:bg-blue-700"
                                    }`}
                                  >
                                    {NEXT_LABELS[order.status]}
                                  </button>
                                )}
                              </div>
                            )}

                            {canDelete && !isLocked && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(order)}
                                className="text-[11px] font-medium text-red-600 hover:text-red-800"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
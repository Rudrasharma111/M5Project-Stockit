import { DragEvent } from "react";
import { formatDate } from "@/lib/format";
import { RestockOrder, RestockStatus } from "@/types/restock-order.types";
import { Button } from "@/components/ui/Button";

const NEXT_STATUS: Partial<Record<RestockStatus, RestockStatus>> = {
  REQUESTED: "APPROVED",
  APPROVED: "ORDERED",
  ORDERED: "RECEIVED",
};

const PREV_STATUS: Partial<Record<RestockStatus, RestockStatus>> = {
  APPROVED: "REQUESTED",
  ORDERED: "APPROVED",
};

const NEXT_LABELS: Partial<Record<RestockStatus, string>> = {
  REQUESTED: "Approve",
  APPROVED: "Mark Ordered",
  ORDERED: "Mark Received",
};

export function RestockColumn({
  status,
  title,
  orders,
  canMove,
  canDelete,
  busyOrderId,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  onMove,
  onDelete,
}: {
  status: RestockStatus;
  title: string;
  orders: RestockOrder[];
  canMove: boolean;
  canDelete: boolean;
  busyOrderId: number | null;
  isDropTarget: boolean;
  onDragStart: (e: DragEvent<HTMLDivElement>, order: RestockOrder) => void;
  onDragOver: (e: DragEvent<HTMLDivElement>, status: RestockStatus) => void;
  onDragLeave: () => void;
  onDrop: (e: DragEvent<HTMLDivElement>, status: RestockStatus) => void;
  onDragEnd: () => void;
  onMove: (order: RestockOrder, next: RestockStatus) => void;
  onDelete: (order: RestockOrder) => void;
}) {
  return (
    <div
      onDragOver={(e) => onDragOver(e, status)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, status)}
      className={`flex min-h-80 flex-col rounded-xl border p-3 transition-colors ${
        isDropTarget
          ? "border-[#0F3D3E] bg-teal-50/50 ring-2 ring-[#0F3D3E]/20"
          : "border-slate-200 bg-slate-50/70"
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
          {title}
        </h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-xs">
          {orders.length}
        </span>
      </div>

      <div className="space-y-3">
        {orders.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
            No orders
          </p>
        ) : (() => {
          const visibleOrders = status === "RECEIVED" ? orders.slice(0, 10) : orders;
          return visibleOrders.map((order) => {
            const isLocked = order.status === "RECEIVED";
            const isBusy = busyOrderId === order.id;
            const nextStatus = NEXT_STATUS[order.status];
            const prevStatus = PREV_STATUS[order.status];

            return (
              <div
                key={order.id}
                draggable={canMove && !isLocked && !isBusy}
                onDragStart={(e) => onDragStart(e, order)}
                onDragEnd={onDragEnd}
                className={`rounded-lg border border-slate-200 bg-white p-3.5 shadow-xs transition-all ${
                  canMove && !isLocked ? "cursor-grab active:cursor-grabbing hover:shadow-md" : ""
                } ${isBusy ? "opacity-60" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{order.itemName}</p>
                  <span className="shrink-0 rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-[#0F3D3E]">
                    +{order.requestedQty}
                  </span>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  #{order.id} · Item #{order.itemId}{order.requestedBy != null ? ` · User #${order.requestedBy}` : ""} · {formatDate(order.createdAt)}
                </p>
                {order.supplierName && (
                  <p className="mt-1 text-xs text-slate-600">Supplier: {order.supplierName}</p>
                )}
                {order.note && (
                  <p className="mt-1 text-xs italic text-slate-500">{order.note}</p>
                )}

                {(canMove || canDelete) && !isLocked && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
                    {canMove && prevStatus && (
                      <Button type="button" variant="secondary" size="sm" disabled={isBusy} onClick={() => onMove(order, prevStatus)}>Back</Button>
                    )}
                    {canMove && nextStatus && (
                      <Button type="button" variant="primary" size="sm" disabled={isBusy} onClick={() => onMove(order, nextStatus)}>{NEXT_LABELS[order.status]}</Button>
                    )}
                    {canDelete && (
                      <Button type="button" variant="danger" size="sm" disabled={isBusy} className="ml-auto" onClick={() => onDelete(order)}>Delete</Button>
                    )}
                  </div>
                )}
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
}
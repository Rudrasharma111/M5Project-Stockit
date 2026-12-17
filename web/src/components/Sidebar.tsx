"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/features/auth/AuthContext";
import {
  AnalyticsEventRecord,
  getAnalyticsServerSnapshot,
  getAnalyticsSnapshot,
  isGaEnabled,
  subscribeAnalytics,
} from "@/lib/analytics";
import { UserRole } from "@/types/auth.types";

const NAV_ITEMS: { label: string; href: string; allowedRoles: UserRole[] }[] = [
  {
    label: "Product Inventory",
    href: "/items",
    allowedRoles: ["admin", "inventory_manager", "staff"],
  },
  {
    label: "Sell & Ledger",
    href: "/stock-ledger",
    allowedRoles: ["admin", "inventory_manager", "staff"],
  },
  {
    label: "Restock Board",
    href: "/restock-board",
    allowedRoles: ["admin", "inventory_manager", "staff"],
  },
  {
    label: "Inventory Location",
    href: "/warehouse",
    allowedRoles: ["admin", "inventory_manager", "staff"],
  },
  {
    label: "Users & Roles",
    href: "/users",
    allowedRoles: ["admin"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth();
  const [showEvents, setShowEvents] = useState(false);

  const rawEvents = useSyncExternalStore(
    subscribeAnalytics,
    getAnalyticsSnapshot,
    getAnalyticsServerSnapshot,
  );

  const events = useMemo<AnalyticsEventRecord[]>(() => {
    try {
      return JSON.parse(rawEvents) as AnalyticsEventRecord[];
    } catch {
      return [];
    }
  }, [rawEvents]);

  const visibleItems = NAV_ITEMS.filter(
    (item) => role !== null && item.allowedRoles.includes(role),
  );

  return (
    <aside className="flex w-60 flex-col border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-200 px-6">
        <span className="text-xl font-bold tracking-tight text-blue-600">
          Stockit
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:translate-x-0.5 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-gray-200 p-3">
        <button
          type="button"
          onClick={() => setShowEvents((prev) => !prev)}
          className="flex w-full items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-left text-xs font-medium text-gray-700 transition-colors hover:bg-gray-100"
        >
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span>Analytics ({events.length})</span>
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              isGaEnabled
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {isGaEnabled ? "GA4" : "Local"}
          </span>
        </button>

        {showEvents && (
          <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-gray-200 bg-white p-2 text-[11px]">
            {events.length === 0 ? (
              <p className="py-2 text-center text-gray-400">No events yet</p>
            ) : (
              events.slice(0, 8).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded bg-gray-50 px-2 py-1"
                >
                  <span className="truncate font-mono text-gray-700">
                    {ev.name}
                  </span>
                  <span className="shrink-0 text-[10px] text-gray-400">
                    {ev.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
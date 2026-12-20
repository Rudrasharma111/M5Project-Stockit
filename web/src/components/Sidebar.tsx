"use client";
import Image from "next/image";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  BoxIcon,
  ChartIcon,
  ChevronRightIcon,
  KanbanIcon,
  LedgerIcon,
  MapPinIcon,
  UsersIcon,
} from "@/components/ui/Icons";
import { useAuth } from "@/features/auth/AuthContext";
import {
  AnalyticsEventRecord,
  getAnalyticsServerSnapshot,
  getAnalyticsSnapshot,
  isGaEnabled,
  subscribeAnalytics,
} from "@/lib/analytics";
import { UserRole } from "@/types/auth.types";

const NAV_ITEMS: {
  label: string;
  href: string;
  allowedRoles: UserRole[];
  icon: "items" | "ledger" | "restock" | "warehouse" | "users";
}[] = [
  {
    label: "Product Inventory",
    href: "/items",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: "items",
  },
  {
    label: "Sell & Ledger",
    href: "/stock-ledger",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: "ledger",
  },
  {
    label: "Restock Board",
    href: "/restock-board",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: "restock",
  },
  {
    label: "Inventory Location",
    href: "/warehouse",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: "warehouse",
  },
  {
    label: "Users & Roles",
    href: "/users",
    allowedRoles: ["admin"],
    icon: "users",
  },
];

function renderNavIcon(icon: (typeof NAV_ITEMS)[number]["icon"]) {
  switch (icon) {
    case "items":
      return <BoxIcon />;
    case "ledger":
      return <LedgerIcon />;
    case "restock":
      return <KanbanIcon />;
    case "warehouse":
      return <MapPinIcon />;
    case "users":
      return <UsersIcon />;
  }
}

export function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth();
  const [expanded, setExpanded] = useState(false);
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

  const displayName = role ? role.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "User";

  return (
    <aside
      className={`relative flex shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ease-out ${
        expanded ? "w-60" : "w-[68px]"
      }`}
    >
      {/* Top Brand + Collapse Toggle */}
      <div className="relative flex h-16 items-center justify-between border-b border-slate-100 px-3.5">
        <Link href="/items" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex shrink-0 items-center justify-center">
            <Image src="/favicon.ico" alt="Stockit" width={28} height={28} unoptimized />
          </div>
          {expanded && (
            <div className="min-w-0">
              <span className="block truncate text-base font-extrabold tracking-tight text-[#0f3d3e]">
                Stockit
              </span>
              <span className="inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                Internal Portal
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          className="absolute -right-3 top-5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-[#0f3d3e]/40 hover:text-[#0f3d3e]"
        >
          <ChevronRightIcon
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1.5 px-2.5 py-4">
        {visibleItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={!expanded ? item.label : undefined}
              className={`group flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-[#0f3d3e] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0f3d3e]"
              } ${!expanded ? "justify-center" : ""}`}
            >
              <span className="shrink-0">{renderNavIcon(item.icon)}</span>
              {expanded && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom GA4 Analytics + User Avatar */}
      <div className="space-y-2 border-t border-slate-100 p-2.5">
        <button
          type="button"
          onClick={() => setShowEvents((prev) => !prev)}
          title={!expanded ? `Analytics (${events.length})` : undefined}
          className={`flex w-full items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 transition hover:border-[#0f3d3e]/30 hover:bg-white ${
            expanded ? "justify-between" : "justify-center"
          }`}
        >
          <span className="flex items-center gap-2">
            <ChartIcon className="h-4 w-4 text-[#0f3d3e]" />
            {expanded && (
              <span className="tabular-nums">Analytics ({events.length})</span>
            )}
          </span>
          {expanded && (
            <span
              className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                isGaEnabled
                  ? "bg-amber-100 text-amber-800"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              {isGaEnabled ? "GA4" : "Local"}
            </span>
          )}
        </button>

        {showEvents && expanded && (
          <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 text-[11px]">
            {events.length === 0 ? (
              <p className="py-1 text-center text-slate-400">No events yet</p>
            ) : (
              events.slice(0, 6).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2 py-1"
                >
                  <span className="truncate font-mono text-[#0f3d3e]">
                    {ev.name}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                    {ev.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        <div
          className={`flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 ${
            !expanded ? "justify-center" : ""
          }`}
        >
          <div
            title={!expanded ? `${displayName} (${role ?? "guest"})` : undefined}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0f3d3e] text-xs font-bold text-white"
          >
            {displayName.charAt(0).toUpperCase()}
          </div>
          {expanded && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {displayName}
              </p>
              <p className="truncate text-[10px] capitalize text-slate-500">
                {role ? role.replace("_", " ") : "Guest"}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
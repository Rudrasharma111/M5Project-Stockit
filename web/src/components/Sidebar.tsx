"use client";
import Image from "next/image";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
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



  const visibleItems = NAV_ITEMS.filter(
    (item) => role !== null && item.allowedRoles.includes(role),
  );

  const displayName = role
    ? role.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "User";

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
            <Image
              src="/favicon.ico"
              alt="Stockit"
              width={28}
              height={28}
              unoptimized
            />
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
            className={`text-[14px] transition-transform duration-200 ${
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

      {/* User Avatar */}
      <div className="space-y-2 border-t border-slate-100 p-2.5">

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


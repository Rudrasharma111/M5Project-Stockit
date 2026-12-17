"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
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
              className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {BoxIcon,ChevronRightIcon,LedgerIcon,MapPinIcon,UsersIcon,} from "@/components/ui/Icons";
import { useAuth } from "@/features/auth/AuthContext";
import { UserRole } from "@/types/types";

// Sidebar navigation config; icon components are stored directly to avoid a switch helper
const NAV_ITEMS: {
  label: string;
  href: string;
  allowedRoles: UserRole[];
  icon: React.ComponentType;
}[] = [
  {
    label: "Product Inventory",
    href: "/items",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: BoxIcon,
  },
  {
    label: "Sell & Ledger",
    href: "/stock-ledger",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: LedgerIcon,
  },
  {
    label: "Inventory Location",
    href: "/warehouse",
    allowedRoles: ["admin", "inventory_manager", "staff"],
    icon: MapPinIcon,
  },
  {
    label: "Users & Roles",
    href: "/users",
    allowedRoles: ["admin"],
    icon: UsersIcon,
  },
];

// Collapsible left sidebar for authenticated Stockit routes
export function Sidebar() {
  const pathname = usePathname();
  const { role } = useAuth();
  // Controls whether the sidebar shows full labels (w-60) or icon-only rail (w-[68px])
  const [expanded, setExpanded] = useState(false);

  // Filter links based on the logged-in user's role
  const visibleItems = NAV_ITEMS.filter(
    (item) => role !== null && item.allowedRoles.includes(role),
  );

  // Format role keys like "inventory_manager" into "Inventory Manager"
  const displayName = role
    ? role.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Guest";

  return (
    <aside
      className={`relative flex shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 ${
        expanded ? "w-60" : "w-[68px]"
      }`}
    >
      {/* Top brand header and floating collapse/expand button */}
      <div className="relative flex h-16 items-center border-b border-slate-100 px-3.5">
        <Link
          href="/items"
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <Image
            src="/favicon.ico"
            alt="Stockit"
            width={28}
            height={28}
            unoptimized
          />
          {expanded && (
            <div className="min-w-0">
              <span className="block truncate text-base font-extrabold text-[#0f3d3e]">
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
          className="absolute -right-3 top-5 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:border-[#0f3d3e]/40 hover:text-[#0f3d3e]"
        >
          <ChevronRightIcon
            className={`text-[14px] transition-transform duration-200 ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Role-filtered navigation links with active-route highlighting */}
      <nav className="flex-1 space-y-1.5 px-2.5 py-4">
        {visibleItems.map(({ href, label, icon: Icon }) => {
          const isActive =
            pathname === href || pathname?.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              title={!expanded ? label : undefined}
              className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? "bg-[#0f3d3e] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#0f3d3e]"
              } ${!expanded ? "justify-center" : ""}`}
            >
              <span className="shrink-0">
                <Icon />
              </span>
              {expanded && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user avatar and current role summary */}
      <div className="border-t border-slate-100 p-2.5">
        <div
          className={`flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 ${
            !expanded ? "justify-center" : ""
          }`}
        >
          <div
            title={!expanded ? displayName : undefined}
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
                {role ? role.replaceAll("_", " ") : "Guest"}
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { LogoutIcon } from "@/components/ui/Icons";
import { useAuth } from "@/features/auth/AuthContext";
import { PendingApproval } from "@/features/auth/PendingApproval";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrator",
  inventory_manager: "Inventory Manager",
  staff: "Staff",
  pending: "Pending Approval",
};

function formatRole(role: string | null | undefined): string {
  if (!role) return "Member";
  if (ROLE_LABELS[role]) return ROLE_LABELS[role];
  return role.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

// Protected layout for /items, /stock-ledger, /users, and /warehouse
export default function DashboardLayout({children,}: {children: React.ReactNode;}) {
  const { token, role, logout } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Wait for client mount so server and first hydration render match
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect unauthenticated users to /login
  useEffect(() => {
    if (mounted && !token) {
      router.replace("/login");
    }
  }, [mounted, token, router]);

  if (!mounted || !token) return null;
  if (role === "pending") return <PendingApproval />;

  const handleLogout = () => {
    logout();
    window.location.replace("/");
  };

  const roleLabel = formatRole(role);

  return (
    <div className="flex min-h-screen  text-slate-900">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-[72px] shrink-0 items-center justify-between gap-4 border-b border-slate-200/70 bg-white px-6 py-3 text-slate-900">
          {" "}
          <div className="min-w-0 leading-tight">
            <h2 className="truncate text-[17px] font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>
            <p className="truncate text-xs font-medium text-slate-500">
              {roleLabel}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="rounded-md bg-amber-100/90 px-2.5 py-1 text-xs font-semibold text-amber-800">
              {role === "admin" ? "Admin" : roleLabel}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-20 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <LogoutIcon className="h-5 w-5 text-slate-600" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-8 py-7">
          <div className="mx-auto max-w-[1380px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

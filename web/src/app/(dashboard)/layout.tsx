"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { LogoutIcon } from "@/components/ui/Icons";
import { useAuth } from "@/features/auth/AuthContext";

function formatRoleLabel(role: string | null): string {
  if (!role) return "Member";
  if (role === "admin") return "Administrator";
  return role
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

const emptySubscribe = () => () => {};

function getClientDateLabel(): string {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, role, isLoading, logout } = useAuth();
  const router = useRouter();
  const isAuthenticated = Boolean(token);

  const dateLabel = useSyncExternalStore(
    emptySubscribe,
    getClientDateLabel,
    () => "",
  );

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm font-medium text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-6 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-3">
            <span className="text-lg leading-none" aria-hidden="true">
              👋
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="truncate text-sm font-bold text-[#0f3d3e] sm:text-base">
                  Hello Rudra
                </h2>
                <span className="hidden text-xs text-slate-400 sm:inline">•</span>
                <span className="hidden truncate text-xs font-medium text-slate-500 sm:inline">
                  {formatRoleLabel(role)}
                </span>
              </div>
              {dateLabel ? (
                <p className="truncate text-[11px] text-slate-400">{dateLabel}</p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80">
              {role ? role.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "User"}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#0f3d3e]/40 hover:bg-slate-50 hover:text-[#0f3d3e]"
            >
              <LogoutIcon className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="animate-fade-up min-w-0 flex-1 px-6 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
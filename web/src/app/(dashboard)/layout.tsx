"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { LogoutIcon } from "@/components/ui/Icons";
import { useAuth } from "@/features/auth/AuthContext";
import { PendingApproval } from "@/features/auth/PendingApproval";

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
      <div className="flex min-h-screen items-center justify-center bg-[#f7f9f9] text-sm font-medium text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (role === "pending") {
    return <PendingApproval />;
  }

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const roleSubtitle =
    role === "admin"
      ? "Administrator"
      : role
        ? role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
        : "Member";

  return (
    <div className="flex min-h-screen bg-[#f7f9f9] text-slate-900">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200/70 bg-white px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="text-2xl leading-none" aria-hidden="true">
              👋
            </span>
            <div className="min-w-0 leading-tight">
              <h2 className="truncate text-[17px] font-bold tracking-tight text-slate-900">
                Welcome back
              </h2>

              <p className="truncate text-xs font-medium text-slate-500">
                {roleSubtitle}
              </p>
            </div>
            {dateLabel ? <span className="sr-only">{dateLabel}</span> : null}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="rounded-md bg-amber-100/90 px-2.5 py-1 text-xs font-semibold text-amber-800">
              {role === "admin" ? "Admin" : (role ?? "User")}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <LogoutIcon className="h-4 w-4 text-slate-600" />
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

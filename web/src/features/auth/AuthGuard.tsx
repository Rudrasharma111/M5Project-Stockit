"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
import { PendingApproval } from "./PendingApproval";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token, role, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !token) {
      router.replace("/login");
    }
  }, [isLoading, token, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-sm text-gray-500">
        Checking session...
      </div>
    );
  }

  if (!token) {
    return null;
  }

  if (role === "pending") {
    return <PendingApproval />;
  }

  return <>{children}</>;
}
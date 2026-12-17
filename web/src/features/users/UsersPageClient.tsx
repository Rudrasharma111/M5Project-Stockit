"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { UsersTable } from "@/features/users/UsersTable";

export function UsersPageClient() {
  const router = useRouter();
  const { role, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && role && role !== "admin") {
      router.replace("/items");
    }
  }, [isLoading, role, router]);

  if (isLoading || role !== "admin") {
    return null;
  }

  return <UsersTable />;
}
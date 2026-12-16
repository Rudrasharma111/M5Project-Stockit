"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { UsersTable } from "@/features/users/UsersTable";

export default function UsersPage() {
  const router = useRouter();
  const { role } = useAuth();

  useEffect(() => {
    if (role && role !== "admin") {
      router.replace("/items");
    }
  }, [role, router]);

  if (role !== "admin") {
    return null;
  }

  return <UsersTable />;
}
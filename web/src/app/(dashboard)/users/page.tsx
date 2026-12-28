// /users page: admin only.
// UI comes from UsersTable (:8000 /users).
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { UsersTable } from "@/features/users/UsersTable";

export default function UsersPage() {
  // ===== ROLE CHECK =====
  const router = useRouter();
  const { role } = useAuth();
  useEffect(() => {
    if (role && role !== "admin") router.replace("/items");
  }, [role, router]);

  // ===== UI =====
  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0f3d3e]">
          users
        </h1>
      </div>
      {role === "admin" && <UsersTable />}
    </>
  );
}
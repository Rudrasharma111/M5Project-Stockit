"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";

export function Navbar() {
  const router = useRouter();
  const { role, logout } = useAuth();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div className="text-sm text-gray-500">Inventory Workspace</div>

      <div className="flex items-center gap-4">
        {role && (
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
            {role.replace("_", " ")}
          </span>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
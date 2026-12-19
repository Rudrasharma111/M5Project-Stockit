"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";

export function PendingApproval() {
  const router = useRouter();
  const { logout } = useAuth();

  function handleBackToLogin() {
    logout();
    router.push("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-amber-200 bg-white p-6 text-center shadow-sm">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          Pending Approval
        </span>

        <h1 className="mt-3 text-xl font-semibold text-slate-900">
          Waiting for Admin Access
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Your account has been created, but an administrator needs to assign
          you a role before you can view or manage inventory.
        </p>

        <button
          type="button"
          onClick={handleBackToLogin}
          className="mt-6 w-full rounded-lg bg-[#0F3D3E] py-2 text-sm font-medium text-white hover:bg-[#0A2E2F]"
        >
          Sign out &amp; Sign in again
        </button>
      </div>
    </div>
  );
}
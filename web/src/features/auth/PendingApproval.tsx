"use client"; // Router navigation and useAuth hook require a Next.js client component

import { useRouter } from "next/navigation";
import { useAuth } from "./AuthContext";
import { Button } from "@/components/ui/Button";

// Shown when a user is authenticated but has not been assigned a role by an admin yet
export function PendingApproval() {
  const router = useRouter();
  const { logout } = useAuth();

  // Clear local auth state and replace history so Back does not return to this screen
  function handleBackToLogin() {
    logout();
    router.replace("/login");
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

        <Button
          type="button"
          variant="primary"
          className="mt-6 w-full"
          onClick={handleBackToLogin}
        >
          Sign in again
        </Button>
      </div>
    </div>
  );
}
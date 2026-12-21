"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { getErrorMessage } from "@/lib/format";
import { trackEvent } from "@/lib/analytics";
import {
  AssignableRole,
  getUsersApi,
  ManagedUser,
  updateUserRoleApi,
} from "@/features/users/usersApi";

function buildInitialRoles(users: ManagedUser[]): Record<number, AssignableRole> {
  const roles: Record<number, AssignableRole> = {};
  for (const u of users) {
    roles[u.id] = u.role === "inventory_manager" ? "inventory_manager" : "staff";
  }
  return roles;
}

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-teal-100 text-[#0F3D3E]",
  inventory_manager: "bg-blue-100 text-blue-800",
  staff: "bg-slate-100 text-slate-700",
  pending: "bg-amber-100 text-amber-800",
};

export function UsersTable() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<Record<number, AssignableRole>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getUsersApi()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setSelectedRoles(buildInitialRoles(data));
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Failed to load users"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveRole(user: ManagedUser) {
    const nextRole = selectedRoles[user.id] ?? "staff";
    setSavingId(user.id);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateUserRoleApi(user.id, nextRole);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      setSuccess(`Updated ${user.name}'s role to ${nextRole.replace("_", " ")}.`);
      trackEvent("user_role_updated", { role: nextRole });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update role"));
    } finally {
      setSavingId(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 animate-pulse">
        Loading users...
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      <Alert kind="error" message={error} />
      <Alert kind="success" message={success} />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">ID</th>
                <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Current Role</th>
              <th className="px-5 py-3.5">Assign Role</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => {
              const isAdmin = user.role === "admin";
              return (
                <tr key={user.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{user.id}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        ROLE_BADGE[user.role] ?? "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {user.role.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {isAdmin ? (
                      <span className="text-xs text-slate-400">Protected</span>
                    ) : (
                      <select
                        value={selectedRoles[user.id] ?? "staff"}
                        onChange={(e) =>
                          setSelectedRoles((prev) => ({
                            ...prev,
                            [user.id]: e.target.value as AssignableRole,
                          }))
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#0F3D3E] focus:outline-none"
                      >
                        <option value="staff">Staff</option>
                        <option value="inventory_manager">Inventory Manager</option>
                      </select>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {!isAdmin && (
                      <button
                        type="button"
                        disabled={savingId === user.id}
                        onClick={() => handleSaveRole(user)}
                        className="rounded-lg bg-[#0F3D3E] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0A2E2F] disabled:opacity-50"
                      >
                        {savingId === user.id ? "Saving..." : "Save"}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
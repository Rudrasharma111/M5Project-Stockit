"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AssignableRole,
  getUsersApi,
  ManagedUser,
  updateUserRoleApi,
} from "@/features/users/usersApi";

function buildInitialRoles(users: ManagedUser[]): Record<number, AssignableRole> {
  const initialRoles: Record<number, AssignableRole> = {};
  for (const u of users) {
    initialRoles[u.id] =
      u.role === "inventory_manager" || u.role === "staff" ? u.role : "staff";
  }
  return initialRoles;
}

const PAGE_SIZE = 10;

export function UsersTable() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<Record<number, AssignableRole>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | string>("all");
  const [page, setPage] = useState(1);
  const [showAddHint, setShowAddHint] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getUsersApi();
      setUsers(data);
      setSelectedRoles(buildInitialRoles(data));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getUsersApi()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setSelectedRoles(buildInitialRoles(data));
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load users");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        String(u.id).includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  async function handleRoleSave(user: ManagedUser) {
    const newRole = selectedRoles[user.id];
    if (!newRole) return;
    setSavingId(user.id);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateUserRoleApi(user.id, newRole);
      setUsers((prev) =>
        prev.map((item) => (item.id === user.id ? updated : item)),
      );
      setSuccess(`Updated ${updated.name}'s role to "${updated.role}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-[28px] font-extrabold tracking-tight text-[#0f3d3e]">
              Users &amp; Roles
            </h1>
            <span className="rounded-full border border-slate-200 bg-white px-3 py-0.5 text-xs font-medium text-slate-600 tabular-nums">
              {users.length} {users.length === 1 ? "team member" : "team members"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Manage team access, permissions, and roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddHint((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0f3d3e] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#0a2e2f]"
        >
          <span className="text-base leading-none">+</span>
          <span>Add User</span>
        </button>
      </div>

      {showAddHint && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900">
          <span>
            New team members register via <strong>/signup</strong> and appear here for role assignment.
          </span>
          <button
            type="button"
            onClick={() => setShowAddHint(false)}
            className="font-semibold text-amber-900 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search users by name, email..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0f3d3e] focus:outline-none focus:ring-2 focus:ring-[#0f3d3e]/15"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by role"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-[#0f3d3e] focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="inventory_manager">Inventory Manager</option>
            <option value="staff">Staff</option>
            <option value="pending">Pending</option>
          </select>

          <button
            type="button"
            onClick={() => void loadUsers()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/70 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3.5">ID</th>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Email</th>
                <th className="px-6 py-3.5">Current Role</th>
                <th className="px-6 py-3.5 text-right">Assign Role / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                    Loading users...
                  </td>
                </tr>
              ) : pageUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                pageUsers.map((user) => {
                  const isAdmin = user.role === "admin";
                  const currentChoice = selectedRoles[user.id] ?? "staff";
                  const isChanged = !isAdmin && currentChoice !== user.role;

                  return (
                    <tr key={user.id} className="transition hover:bg-slate-50/70">
                      <td className="px-6 py-4 font-mono text-xs text-slate-400 tabular-nums">
                        #{user.id}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0f3d3e]/10 text-xs font-bold text-[#0f3d3e]">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="font-semibold text-slate-900">
                            {user.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{user.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            user.role === "admin"
                              ? "bg-amber-100 text-amber-800"
                              : user.role === "inventory_manager"
                                ? "bg-[#0f3d3e]/10 text-[#0f3d3e]"
                                : user.role === "pending"
                                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                                  : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isAdmin ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500">
                            <span>Admin (Locked)</span>
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <select
                              value={currentChoice}
                              onChange={(e) =>
                                setSelectedRoles((prev) => ({
                                  ...prev,
                                  [user.id]: e.target.value as AssignableRole,
                                }))
                              }
                              aria-label={`Assign role for ${user.name}`}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0f3d3e] focus:outline-none"
                            >
                              <option value="staff">staff</option>
                              <option value="inventory_manager">inventory_manager</option>
                            </select>
                            <button
                              type="button"
                              disabled={savingId === user.id || !isChanged}
                              onClick={() => void handleRoleSave(user)}
                              className="rounded-lg bg-[#0f3d3e] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0a2e2f] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {savingId === user.id ? "Saving..." : "Save"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Pagination */}
        <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500">
          <span className="tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
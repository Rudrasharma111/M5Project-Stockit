"use client";

import { useEffect, useState } from "react";
import {
  AssignableRole,
  getUsersApi,
  ManagedUser,
  updateUserRoleApi,
} from "./usersApi";

function buildInitialRoles(
  data: ManagedUser[],
): Record<number, AssignableRole> {
  const initialRoles: Record<number, AssignableRole> = {};
  for (const u of data) {
    initialRoles[u.id] =
      u.role === "inventory_manager" || u.role === "staff" ? u.role : "staff";
  }
  return initialRoles;
}

export function UsersTable() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<
    Record<number, AssignableRole>
  >({});
  const [isLoading, setIsLoading] = useState(true);
  const [savingUserId, setSavingUserId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    getUsersApi()
      .then((data) => {
        if (!active) return;
        setUsers(data);
        setSelectedRoles(buildInitialRoles(data));
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load users");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleRoleSave(user: ManagedUser) {
    const newRole = selectedRoles[user.id];
    if (!newRole) return;

    setError("");
    setSuccess("");
    setSavingUserId(user.id);

    try {
      const updated = await updateUserRoleApi(user.id, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u)),
      );
      setSuccess(`Updated ${updated.name}'s role to "${updated.role}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setSavingUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Users & Roles</h1>
        <p className="text-sm text-gray-500">
          Approve pending users or change staff and manager roles
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            No users found.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs font-medium uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Current Role</th>
                <th className="px-4 py-3 text-right">Assign Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => {
                const isAdmin = user.role === "admin";
                return (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">
                      #{user.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {user.name}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.role === "pending"
                            ? "bg-amber-100 text-amber-800"
                            : user.role === "admin"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isAdmin ? (
                        <span className="text-xs text-gray-400">
                          Admin (Locked)
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <select
                            value={selectedRoles[user.id] || "staff"}
                            onChange={(e) =>
                              setSelectedRoles((prev) => ({
                                ...prev,
                                [user.id]: e.target.value as AssignableRole,
                              }))
                            }
                            className="rounded-md border border-gray-300 bg-white px-2.5 py-1 text-xs text-gray-900 focus:border-blue-600 focus:outline-none"
                          >
                            <option value="staff">staff</option>
                            <option value="inventory_manager">
                              inventory_manager
                            </option>
                          </select>
                          <button
                            type="button"
                            disabled={savingUserId === user.id}
                            onClick={() => handleRoleSave(user)}
                            className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            {savingUserId === user.id ? "Saving..." : "Update"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
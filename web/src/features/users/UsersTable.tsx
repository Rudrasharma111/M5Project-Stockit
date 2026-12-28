"use client";
// Admin's users table. Calls FastAPI (:8000) /users.
import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { getErrorMessage } from "@/lib/format";
import type { AssignableRole, ManagedUser } from "@/types/types";
import { getUsersApi, updateUserRoleApi } from "./usersApi";

const BADGE: Record<string, string> = {
  admin: "bg-teal-100 text-[#0F3D3E]",
  inventory_manager: "bg-blue-100 text-blue-800",
  staff: "bg-slate-100 text-slate-700",
  pending: "bg-amber-100 text-amber-800",
};
const TH = "px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500";
const TD = "px-5 py-3.5";
const ROLES: AssignableRole[] = ["pending", "staff", "inventory_manager"];
const label = (role: string) => role.replaceAll("_", " "); // inventory_manager -> inventory manager

export function UsersTable() {
  const [users, setUsers] = useState<ManagedUser[]>();
  const [picked, setPicked] = useState<Record<number, AssignableRole>>({}); // chosen in dropdown
  const [savingId, setSavingId] = useState<number>();
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string }>();

  const showError = (err: unknown, text: string) => setMsg({ kind: "error", text: getErrorMessage(err, text) });

  useEffect(() => {
    getUsersApi().then(setUsers).catch((err) => showError(err, "Failed to load users"));
  }, []);

  async function handleSave(user: ManagedUser) {
    const role = picked[user.id] ?? (user.role as AssignableRole);
    setSavingId(user.id);
    setMsg(undefined);
    try {
      await updateUserRoleApi(user.id, role);
      setUsers(await getUsersApi());
      setMsg({ kind: "success", text: `Updated ${user.name}'s role to ${label(role)}.` });
      window.gtag?.("event", "user_role_updated", { role });
    } catch (err) {
      showError(err, "Failed to update role");
    } finally {
      setSavingId(undefined);
    }
  }

  if (!users && !msg) return <div className="p-8 text-center text-sm text-slate-500">Loading users...</div>;

  return (
    <div className="space-y-4 animate-fade-up">
      {msg && <Alert kind={msg.kind} message={msg.text} />}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={TH}>ID</th>
              <th className={TH}>User</th>
              <th className={TH}>Current Role</th>
              <th className={TH}>Assign Role</th>
              <th className={`${TH} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users?.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70">
                <td className={`${TD} font-mono text-xs text-slate-500`}>{u.id}</td>
                <td className={TD}>
                  <p className="font-medium text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className={TD}>
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${BADGE[u.role] ?? BADGE.staff}`}>
                    {label(u.role)}
                  </span>
                </td>
                <td className={TD}>
                  {u.role === "admin" ? (
                    <span className="text-xs text-slate-600">Protected</span>
                  ) : (
                    <Select
                      aria-label={`Change role for ${u.email}`}
                      value={picked[u.id] ?? u.role}
                      onChange={(e) => setPicked({ ...picked, [u.id]: e.target.value as AssignableRole })}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{label(r)}</option>
                      ))}
                    </Select>
                  )}
                </td>
                <td className={`${TD} text-right`}>
                  {u.role !== "admin" && (
                    <Button type="button" variant="primary" size="sm" disabled={savingId === u.id} onClick={() => handleSave(u)}>
                      {savingId === u.id ? "Saving..." : "Save"}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
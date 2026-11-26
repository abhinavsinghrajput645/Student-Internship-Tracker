import { useCallback, useEffect, useState } from "react";
import { Search, KeyRound, Copy, Check } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import api, { getErrorMessage } from "../api/client";

const ROLES = ["student", "faculty", "tpo", "admin", "coordinator"];

export const UsersAdminPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tokenInfo, setTokenInfo] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/users", {
        params: { search, role: roleFilter },
      });
      setUsers(data.users);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleRoleChange = async (userId, nextRole) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}`, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleGenerateResetToken = async (user) => {
    setError("");
    try {
      const { data } = await api.post(`/admin/users/${user._id}/reset-token`);
      setTokenInfo({ email: user.email, token: data.resetToken });
      setCopied(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const copyToken = async () => {
    if (!tokenInfo) return;
    await navigator.clipboard.writeText(tokenInfo.token);
    setCopied(true);
  };

  return (
    <AppLayout
      title="User & Role Management"
      subtitle="Complete Admin control over Student, Faculty, TPO, and Admin permissions"
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3">
          <div className="flex-1 min-w-56 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user name, email, roll number, or department..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="All">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {tokenInfo && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-semibold text-blue-900">
                One-time password reset token for {tokenInfo.email}:
              </p>
              <p className="font-mono text-xs text-blue-800 mt-0.5">{tokenInfo.token}</p>
            </div>
            <button
              type="button"
              onClick={copyToken}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-300 text-xs font-semibold text-blue-800"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Token"}
            </button>
          </div>
        )}

        {loading ? (
          <div className="h-48 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">User</th>
                    <th className="py-3.5 px-4">Department / Batch</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4 text-right">Password Reset</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <p>{u.department || "—"}</p>
                        <p className="text-slate-400">
                          {u.batch || (u.graduationYear ? `Class of ${u.graduationYear}` : "")}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white uppercase"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleGenerateResetToken(u)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          Reset Token
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

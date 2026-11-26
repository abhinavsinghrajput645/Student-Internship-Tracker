import { useCallback, useEffect, useState } from "react";
import { Building2, Plus, Search, Trash2, CheckCircle2, MapPin, Calendar } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Modal } from "../components/common/Modal";
import { EmptyState } from "../components/common/EmptyState";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/client";

export const DrivesPage = () => {
  const { user } = useAuth();
  const canManage = ["tpo", "admin", "coordinator"].includes(user?.role);

  const [drives, setDrives] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    company: "",
    role: "",
    location: "Remote",
    workMode: "Hybrid",
    stipend: "",
    eligibleDepartments: "Computer Science, Information Technology",
    eligibleBatchYear: "2027",
    deadline: "",
    applyUrl: "",
    description: "",
  });
  const [saving, setSaving] = useState(false);

  const fetchDrives = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/drives", {
        params: { search, status: statusFilter },
      });
      setDrives(data.drives);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(fetchDrives, 200);
    return () => clearTimeout(t);
  }, [fetchDrives]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/drives", form);
      setModalOpen(false);
      setForm({
        company: "",
        role: "",
        location: "Remote",
        workMode: "Hybrid",
        stipend: "",
        eligibleDepartments: "Computer Science, Information Technology",
        eligibleBatchYear: "2027",
        deadline: "",
        applyUrl: "",
        description: "",
      });
      fetchDrives();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (drive) => {
    try {
      const nextStatus = drive.status === "Open" ? "Closed" : "Open";
      const { data } = await api.patch(`/drives/${drive._id}/status`, { status: nextStatus });
      setDrives((prev) => prev.map((d) => (d._id === drive._id ? data.drive : d)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this internship drive?")) return;
    try {
      await api.delete(`/drives/${id}`);
      setDrives((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleApply = async (id) => {
    setError("");
    setNotice("");
    try {
      const { data } = await api.post(`/drives/${id}/apply`);
      setNotice(data.message);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout
      title="Companies & Internship Drives"
      subtitle="Campus internship opportunities managed by the Training & Placement Office (TPO)"
      actions={
        canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Post Drive
          </button>
        )
      }
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3">
          <div className="flex-1 min-w-56 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, or location..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="All">All Drives</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}
        {notice && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {notice}
          </div>
        )}

        {loading ? (
          <div className="h-48 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : drives.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No internship drives posted yet"
            description={
              canManage
                ? "Post a campus company drive so eligible students can apply and track it."
                : "Check back soon for new internship drives posted by your Placement Cell."
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {drives.map((drive) => (
              <div
                key={drive._id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{drive.role}</h3>
                      <p className="text-sm font-medium text-blue-700">{drive.company}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        drive.status === "Open"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {drive.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {drive.location} ({drive.workMode})
                    </span>
                    {drive.stipend && (
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                        {drive.stipend}
                      </span>
                    )}
                    {drive.deadline && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Due {new Date(drive.deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {drive.description && (
                    <p className="text-sm text-slate-600 line-clamp-3">{drive.description}</p>
                  )}

                  <p className="text-xs text-slate-500">
                    Eligible: {drive.eligibleDepartments?.join(", ") || "All"}
                    {drive.eligibleBatchYear ? ` • Batch ${drive.eligibleBatchYear}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  {user?.role === "student" ? (
                    <button
                      type="button"
                      disabled={drive.status !== "Open"}
                      onClick={() => handleApply(drive._id)}
                      className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-50"
                    >
                      {drive.status === "Open" ? "Apply & Track Application" : "Drive Closed"}
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(drive)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Mark {drive.status === "Open" ? "Closed" : "Open"}
                        </button>
                      )}
                      {["tpo", "admin"].includes(user?.role) && (
                        <button
                          type="button"
                          onClick={() => handleDelete(drive._id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete drive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Post Company Internship Drive"
        subtitle="Publish an internship opportunity for students to apply and track"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company *</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm((p) => ({ ...p, company: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Role *</label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Work Mode</label>
              <select
                value={form.workMode}
                onChange={(e) => setForm((p) => ({ ...p, workMode: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Stipend</label>
              <input
                type="text"
                value={form.stipend}
                onChange={(e) => setForm((p) => ({ ...p, stipend: e.target.value }))}
                placeholder="e.g. ₹25,000 / month"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Eligible Departments (comma-separated)
              </label>
              <input
                type="text"
                value={form.eligibleDepartments}
                onChange={(e) => setForm((p) => ({ ...p, eligibleDepartments: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Graduation Year
              </label>
              <input
                type="number"
                value={form.eligibleBatchYear}
                onChange={(e) => setForm((p) => ({ ...p, eligibleBatchYear: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? "Publishing..." : "Publish Drive"}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
};

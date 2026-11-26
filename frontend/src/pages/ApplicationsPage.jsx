import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  FileText,
  Award,
  Eye,
  Briefcase,
} from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { StatusBadge } from "../components/common/StatusBadge";
import { EmptyState } from "../components/common/EmptyState";
import {
  ApplicationFormModal,
  APPLICATION_STATUSES,
} from "../components/applications/ApplicationFormModal";
import { ApplicationDetailModal } from "../components/applications/ApplicationDetailModal";
import api, { getErrorMessage } from "../api/client";

export const ApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");
  const [workModeFilter, setWorkModeFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [detailApp, setDetailApp] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/applications", {
        params: {
          search,
          status: statusFilter,
          verificationStatus: verificationFilter,
          workMode: workModeFilter,
        },
      });
      setApplications(data.applications);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, verificationFilter, workModeFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchApplications]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this application and any associated weekly logs?")) return;
    try {
      await api.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleSaved = () => {
    fetchApplications();
  };

  const handleDocumentUpdated = (updatedApp) => {
    setDetailApp(updatedApp);
    setApplications((prev) =>
      prev.map((item) => (item._id === updatedApp._id ? updatedApp : item))
    );
  };

  return (
    <AppLayout
      title="Internship Applications"
      subtitle="Add, update, filter, and upload offer letters or completion certificates"
      actions={
        <button
          type="button"
          onClick={() => {
            setEditingApp(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          New Application
        </button>
      }
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 relative">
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
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Verification</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Needs Revision">Needs Revision</option>
            </select>

            <select
              value={workModeFilter}
              onChange={(e) => setWorkModeFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Onsite">Onsite</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-56 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No internship applications found"
            description="Add your first internship application or adjust your search and filter criteria."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingApp(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Add Application
              </button>
            }
          />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Company & Role</th>
                    <th className="py-3.5 px-4">Mode / Location</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Verification</th>
                    <th className="py-3.5 px-4">Documents</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {applications.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{app.company}</p>
                        <p className="text-xs text-slate-500">{app.role}</p>
                        {app.stipend && (
                          <p className="text-xs text-blue-700 mt-0.5">{app.stipend}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <span className="font-medium text-slate-800">{app.workMode}</span>
                        <p className="text-xs text-slate-500">{app.location || "—"}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={app.verificationStatus} />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailApp(app)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${
                              app.offerLetter
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <FileText className="w-3 h-3" />
                            Offer
                          </button>
                          <button
                            type="button"
                            onClick={() => setDetailApp(app)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${
                              app.completionCertificate
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            <Award className="w-3 h-3" />
                            Cert
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailApp(app)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50"
                            title="View details & documents"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingApp(app);
                              setFormOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                            title="Edit application"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(app._id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete application"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ApplicationFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialData={editingApp}
        onSaved={handleSaved}
      />

      <ApplicationDetailModal
        isOpen={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        application={detailApp}
        onDocumentUpdated={handleDocumentUpdated}
      />
    </AppLayout>
  );
};

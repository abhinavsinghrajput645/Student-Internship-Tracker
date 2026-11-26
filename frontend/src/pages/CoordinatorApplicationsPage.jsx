import { useCallback, useEffect, useState } from "react";
import { Search, CheckCircle2, AlertCircle, Eye, FileText, Award } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { StatusBadge } from "../components/common/StatusBadge";
import { Modal } from "../components/common/Modal";
import { ApplicationDetailModal } from "../components/applications/ApplicationDetailModal";
import { APPLICATION_STATUSES } from "../components/applications/ApplicationFormModal";
import api, { fetchAuthenticatedFile, getErrorMessage } from "../api/client";

export const CoordinatorApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [verificationFilter, setVerificationFilter] = useState("All");

  const [detailApp, setDetailApp] = useState(null);
  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifyStatus, setVerifyStatus] = useState("Verified");
  const [remarks, setRemarks] = useState("");
  const [savingVerify, setSavingVerify] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/coordinator/applications", {
        params: {
          search,
          status: statusFilter,
          verificationStatus: verificationFilter,
        },
      });
      setApplications(data.applications);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, verificationFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchApplications, 200);
    return () => clearTimeout(timer);
  }, [fetchApplications]);

  const openVerifyModal = (app, presetStatus = "Verified") => {
    setVerifyTarget(app);
    setVerifyStatus(presetStatus);
    setRemarks(app.coordinatorRemarks || "");
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyTarget) return;
    setSavingVerify(true);
    setError("");
    try {
      const { data } = await api.patch(`/coordinator/applications/${verifyTarget._id}/verify`, {
        verificationStatus: verifyStatus,
        coordinatorRemarks: remarks,
      });
      setApplications((prev) =>
        prev.map((item) => (item._id === data.application._id ? data.application : item))
      );
      setVerifyTarget(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSavingVerify(false);
    }
  };

  const viewDocument = async (appId, docType, originalName) => {
    try {
      await fetchAuthenticatedFile(`/applications/${appId}/documents/${docType}`, originalName);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout
      title="Verify Student Applications"
      subtitle="Inspect offer letters, completion certificates, and approve student internship records"
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, roll number, company, or role..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="All">All Stages</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="All">All Verification States</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Needs Revision">Needs Revision</option>
          </select>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-56 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Student</th>
                    <th className="py-3.5 px-4">Company & Role</th>
                    <th className="py-3.5 px-4">Stage</th>
                    <th className="py-3.5 px-4">Documents</th>
                    <th className="py-3.5 px-4">Verification</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {applications.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-500">
                        No applications match the current filters.
                      </td>
                    </tr>
                  ) : (
                    applications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{app.student?.name}</p>
                          <p className="text-xs text-slate-500">
                            {app.student?.rollNumber || "—"} • {app.student?.department || "—"}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-slate-900">{app.company}</p>
                          <p className="text-xs text-slate-500">{app.role}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {app.offerLetter ? (
                              <button
                                type="button"
                                onClick={() =>
                                  viewDocument(app._id, "offerLetter", app.offerLetter.originalName)
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                              >
                                <FileText className="w-3 h-3" />
                                Offer
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">No Offer</span>
                            )}
                            {app.completionCertificate && (
                              <button
                                type="button"
                                onClick={() =>
                                  viewDocument(
                                    app._id,
                                    "completionCertificate",
                                    app.completionCertificate.originalName
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                              >
                                <Award className="w-3 h-3" />
                                Cert
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={app.verificationStatus} />
                          {app.coordinatorRemarks && (
                            <p className="text-[11px] text-slate-500 max-w-44 truncate mt-0.5">
                              {app.coordinatorRemarks}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailApp(app)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                              title="Inspect details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openVerifyModal(app, "Verified")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => openVerifyModal(app, "Needs Revision")}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50"
                            >
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                              Flag
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <ApplicationDetailModal
        isOpen={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        application={detailApp}
        readOnly
      />

      <Modal
        isOpen={Boolean(verifyTarget)}
        onClose={() => setVerifyTarget(null)}
        title="Verify Internship Application"
        subtitle={
          verifyTarget
            ? `${verifyTarget.student?.name} — ${verifyTarget.role} at ${verifyTarget.company}`
            : ""
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleVerifySubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Verification Status
            </label>
            <select
              value={verifyStatus}
              onChange={(e) => setVerifyStatus(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="Verified">Verified</option>
              <option value="Pending">Pending</option>
              <option value="Needs Revision">Needs Revision</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Coordinator Remarks
            </label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add verification notes or instructions if revision is needed..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setVerifyTarget(null)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingVerify}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {savingVerify ? "Saving..." : "Save Verification"}
            </button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
};

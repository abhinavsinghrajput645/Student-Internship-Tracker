import { useCallback, useEffect, useState } from "react";
import { Search, Eye, CheckCircle2, Clock, Briefcase } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Modal } from "../components/common/Modal";
import { StatusBadge } from "../components/common/StatusBadge";
import api, { getErrorMessage } from "../api/client";

export const CoordinatorStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [feedbackMap, setFeedbackMap] = useState({});

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/coordinator/students", {
        params: { search },
      });
      setStudents(data.students);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 200);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const openStudentDetail = async (studentId) => {
    setDetailLoading(true);
    setError("");
    try {
      const { data } = await api.get(`/coordinator/students/${studentId}`);
      setSelectedDetail(data);
      const initialFeedback = {};
      for (const log of data.logs) {
        initialFeedback[log._id] = log.mentorFeedback || "";
      }
      setFeedbackMap(initialFeedback);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const handleReviewLog = async (logId, reviewStatus) => {
    try {
      const { data } = await api.patch(`/coordinator/logs/${logId}/review`, {
        reviewStatus,
        mentorFeedback: feedbackMap[logId] || "",
      });
      setSelectedDetail((prev) =>
        prev
          ? {
              ...prev,
              logs: prev.logs.map((l) => (l._id === data.log._id ? data.log : l)),
            }
          : null
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout
      title="Students Directory"
      subtitle="Monitor student profiles, internship progress, and weekly log submissions"
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name, email, roll no, or department..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-56 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((student) => (
              <div
                key={student._id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">{student.name}</h3>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      {student.rollNumber || "Student"}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-2">
                    {student.department || "Unspecified Dept"}
                    {student.graduationYear ? ` • Class of ${student.graduationYear}` : ""}
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-center">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {student.stats.totalApplications}
                      </p>
                      <p className="text-[11px] text-slate-500">Apps</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-emerald-700">
                        {student.stats.ongoingOrCompleted}
                      </p>
                      <p className="text-[11px] text-slate-500">Placed</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-blue-700">
                        {student.stats.totalHours}h
                      </p>
                      <p className="text-[11px] text-slate-500">Logged</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openStudentDetail(student._id)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Inspect Applications & Weekly Logs
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedDetail) || detailLoading}
        onClose={() => setSelectedDetail(null)}
        title={selectedDetail ? selectedDetail.student.name : "Loading student..."}
        subtitle={
          selectedDetail
            ? `${selectedDetail.student.rollNumber || ""} • ${selectedDetail.student.department || ""}`
            : ""
        }
        maxWidth="max-w-3xl"
      >
        {detailLoading || !selectedDetail ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading student records...</div>
        ) : (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-blue-600" />
                Applications ({selectedDetail.applications.length})
              </h4>
              {selectedDetail.applications.length === 0 ? (
                <p className="text-xs text-slate-500">No applications recorded.</p>
              ) : (
                <div className="space-y-2">
                  {selectedDetail.applications.map((app) => (
                    <div
                      key={app._id}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {app.role} — {app.company}
                        </p>
                        <p className="text-xs text-slate-500">{app.workMode}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={app.status} />
                        <StatusBadge status={app.verificationStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-blue-600" />
                Weekly Logs ({selectedDetail.logs.length})
              </h4>
              {selectedDetail.logs.length === 0 ? (
                <p className="text-xs text-slate-500">No weekly logs submitted yet.</p>
              ) : (
                <div className="space-y-3">
                  {selectedDetail.logs.map((log) => (
                    <div key={log._id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-blue-700">
                          Week {log.weekNumber} • {log.application?.company} ({log.hoursWorked} hrs)
                        </span>
                        <StatusBadge status={log.reviewStatus} />
                      </div>
                      <p className="text-sm font-medium text-slate-900">{log.summary}</p>
                      <p className="text-xs text-slate-600">{log.tasksCompleted}</p>

                      <div className="pt-2 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={feedbackMap[log._id] || ""}
                          onChange={(e) =>
                            setFeedbackMap((prev) => ({ ...prev, [log._id]: e.target.value }))
                          }
                          placeholder="Add mentor feedback..."
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleReviewLog(log._id, "Reviewed")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark Reviewed
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewLog(log._id, "Needs Update")}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Needs Update
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
};

import { useCallback, useEffect, useState } from "react";
import { Plus, ClipboardList, Pencil, Trash2, Clock } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { StatusBadge } from "../components/common/StatusBadge";
import { EmptyState } from "../components/common/EmptyState";
import { WeeklyLogModal } from "../components/logs/WeeklyLogModal";
import api, { getErrorMessage } from "../api/client";

export const WeeklyLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [logsRes, appsRes] = await Promise.all([
        api.get("/logs", { params: { applicationId: selectedApp } }),
        api.get("/applications"),
      ]);
      setLogs(logsRes.data.logs);
      setApplications(appsRes.data.applications);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectedApp]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this weekly progress log?")) return;
    try {
      await api.delete(`/logs/${id}`);
      setLogs((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout
      title="Weekly Internship Progress Logs"
      subtitle="Record weekly hours, deliverables, and coordinator feedback"
      actions={
        <button
          type="button"
          disabled={applications.length === 0}
          onClick={() => {
            setEditingLog(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          Add Weekly Log
        </button>
      }
    >
      <div className="space-y-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-700">Filter by Internship:</label>
            <select
              value={selectedApp}
              onChange={(e) => setSelectedApp(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Internships</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.company} — {app.role}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>
              Total logged:{" "}
              <strong className="text-slate-900">
                {logs.reduce((sum, l) => sum + (l.hoursWorked || 0), 0)} hours
              </strong>
            </span>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-48 rounded-xl bg-white border border-slate-200 animate-pulse" />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="Add an internship application first"
            description="Weekly progress logs are linked to an internship application. Create an application on the Applications page first."
          />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No weekly logs submitted yet"
            description="Keep a structured weekly journal of tasks completed, skills learned, and hours worked."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingLog(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Submit Week 1 Log
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {logs.map((log) => (
              <div
                key={log._id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white text-xs font-semibold">
                        Week {log.weekNumber}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {log.application?.company} — {log.application?.role}
                      </span>
                      <StatusBadge status={log.reviewStatus} />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(log.weekStartDate).toLocaleDateString()} –{" "}
                      {new Date(log.weekEndDate).toLocaleDateString()} • {log.hoursWorked} hours
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLog(log);
                        setModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                      title="Edit log"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(log._id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-slate-900">{log.summary}</p>
                  <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">
                    {log.tasksCompleted}
                  </p>
                </div>

                {(log.learnings || log.challenges) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                    {log.learnings && (
                      <div className="bg-slate-50 rounded-lg p-3">
                        <span className="font-semibold text-slate-700 block mb-0.5">
                          Key Learnings
                        </span>
                        <p className="text-slate-600">{log.learnings}</p>
                      </div>
                    )}
                    {log.challenges && (
                      <div className="bg-slate-50 rounded-lg p-3">
                        <span className="font-semibold text-slate-700 block mb-0.5">
                          Challenges
                        </span>
                        <p className="text-slate-600">{log.challenges}</p>
                      </div>
                    )}
                  </div>
                )}

                {log.mentorFeedback && (
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-slate-700">
                    <span className="font-semibold text-blue-800">Coordinator Feedback: </span>
                    {log.mentorFeedback}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <WeeklyLogModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        applications={applications}
        initialData={editingLog}
        onSaved={loadData}
      />
    </AppLayout>
  );
};

import { useEffect, useState } from "react";
import { Modal } from "../common/Modal";
import api, { getErrorMessage } from "../../api/client";

export const WeeklyLogModal = ({ isOpen, onClose, applications, initialData, onSaved }) => {
  const [form, setForm] = useState({
    applicationId: "",
    weekNumber: 1,
    weekStartDate: "",
    weekEndDate: "",
    hoursWorked: 40,
    summary: "",
    tasksCompleted: "",
    learnings: "",
    challenges: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) {
      setForm({
        applicationId: initialData.application?._id || initialData.application || "",
        weekNumber: initialData.weekNumber || 1,
        weekStartDate: initialData.weekStartDate
          ? new Date(initialData.weekStartDate).toISOString().split("T")[0]
          : "",
        weekEndDate: initialData.weekEndDate
          ? new Date(initialData.weekEndDate).toISOString().split("T")[0]
          : "",
        hoursWorked: initialData.hoursWorked || 40,
        summary: initialData.summary || "",
        tasksCompleted: initialData.tasksCompleted || "",
        learnings: initialData.learnings || "",
        challenges: initialData.challenges || "",
      });
    } else {
      const preferredApp =
        applications.find((a) => ["Ongoing", "Offered", "Completed"].includes(a.status)) ||
        applications[0];
      const today = new Date();
      const weekAgo = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000);
      setForm({
        applicationId: preferredApp?._id || "",
        weekNumber: 1,
        weekStartDate: weekAgo.toISOString().split("T")[0],
        weekEndDate: today.toISOString().split("T")[0],
        hoursWorked: 40,
        summary: "",
        tasksCompleted: "",
        learnings: "",
        challenges: "",
      });
    }
    setError("");
  }, [initialData, applications, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (initialData?._id) {
        const { data } = await api.put(`/logs/${initialData._id}`, form);
        onSaved(data.log, "updated");
      } else {
        const { data } = await api.post("/logs", form);
        onSaved(data.log, "created");
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Weekly Progress Log" : "Submit Weekly Progress Log"}
      subtitle="Document weekly milestones, hours worked, and key learnings for coordinator review."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Internship Application *
          </label>
          <select
            name="applicationId"
            required
            disabled={Boolean(initialData)}
            value={form.applicationId}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select an internship</option>
            {applications.map((app) => (
              <option key={app._id} value={app._id}>
                {app.company} — {app.role} ({app.status})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Week # *</label>
            <input
              type="number"
              name="weekNumber"
              min={1}
              max={52}
              required
              value={form.weekNumber}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Hours Worked *</label>
            <input
              type="number"
              name="hoursWorked"
              min={1}
              max={100}
              required
              value={form.hoursWorked}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Start Date *</label>
            <input
              type="date"
              name="weekStartDate"
              required
              value={form.weekStartDate}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">End Date *</label>
            <input
              type="date"
              name="weekEndDate"
              required
              value={form.weekEndDate}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Weekly Summary *
          </label>
          <input
            type="text"
            name="summary"
            required
            value={form.summary}
            onChange={handleChange}
            placeholder="One-line summary of this week's focus"
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Tasks Completed *
          </label>
          <textarea
            name="tasksCompleted"
            rows={3}
            required
            value={form.tasksCompleted}
            onChange={handleChange}
            placeholder="Describe features built, bugs fixed, meetings attended..."
            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Key Learnings</label>
            <textarea
              name="learnings"
              rows={2}
              value={form.learnings}
              onChange={handleChange}
              placeholder="Tools, architecture, or skills learned"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Challenges</label>
            <textarea
              name="challenges"
              rows={2}
              value={form.challenges}
              onChange={handleChange}
              placeholder="Blockers encountered and how you solved them"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? "Saving..." : initialData ? "Update Log" : "Submit Log"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  CheckSquare,
  Briefcase,
  Award,
  ArrowRight,
  Clock,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { AppLayout } from "../components/layout/AppLayout";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import api, { getErrorMessage } from "../api/client";

export const CoordinatorDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/coordinator/analytics");
        setAnalytics(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  const overview = analytics?.overview || {
    totalStudents: 0,
    placedStudentsCount: 0,
    totalApplications: 0,
    pendingVerifications: 0,
    verifiedApplications: 0,
    activeInternships: 0,
    completedInternships: 0,
    totalLogs: 0,
    totalHoursLogged: 0,
  };

  return (
    <AppLayout
      title="Coordinator Analytics Hub"
      subtitle="Monitor student internship placements, verify documents, and review weekly logs"
      actions={
        <Link
          to="/coordinator/applications"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          <CheckSquare className="w-4 h-4" />
          Review Verifications ({overview.pendingVerifications})
        </Link>
      }
    >
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Registered Students"
              value={overview.totalStudents}
              subtitle={`${overview.placedStudentsCount} with offers or active roles`}
              icon={Users}
              accent="navy"
            />
            <StatCard
              title="Pending Verifications"
              value={overview.pendingVerifications}
              subtitle={`${overview.verifiedApplications} verified of ${overview.totalApplications}`}
              icon={CheckSquare}
              accent="amber"
            />
            <StatCard
              title="Active & Completed"
              value={overview.activeInternships + overview.completedInternships}
              subtitle={`${overview.activeInternships} ongoing, ${overview.completedInternships} completed`}
              icon={Award}
              accent="emerald"
            />
            <StatCard
              title="Weekly Logs Submitted"
              value={overview.totalLogs}
              subtitle={`${overview.totalHoursLogged} total internship hours`}
              icon={Clock}
              accent="blue"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <h2 className="text-base font-semibold text-slate-900">
                Applications by Stage
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Campus-wide distribution across internship pipeline statuses
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics?.statusChartData || []}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <h2 className="text-base font-semibold text-slate-900">
                Department Participation
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Students and total internship applications by academic department
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics?.departmentBreakdown || []}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="department" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="students" name="Students" fill="#0f172a" radius={[4, 4, 0, 0]} />
                    <Bar
                      dataKey="applications"
                      name="Applications"
                      fill="#3b82f6"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">
                  Recent Student Applications
                </h2>
              </div>
              <Link
                to="/coordinator/applications"
                className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
              >
                Open Verification Queue <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {analytics?.recentApplications?.length ? (
              <div className="divide-y divide-slate-100">
                {analytics.recentApplications.map((app) => (
                  <div
                    key={app._id}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {app.student?.name}{" "}
                        <span className="font-normal text-slate-500">
                          ({app.student?.rollNumber || app.student?.department || "Student"})
                        </span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {app.role} at <span className="font-medium text-slate-700">{app.company}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={app.status} />
                      <StatusBadge status={app.verificationStatus} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-slate-500">
                No student applications recorded yet.
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
};

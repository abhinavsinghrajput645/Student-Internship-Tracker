import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  TrendingUp,
  Award,
  Clock,
  CheckCircle2,
  Plus,
  Building2,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { AppLayout } from "../components/layout/AppLayout";
import { StatCard } from "../components/common/StatCard";
import { StatusBadge } from "../components/common/StatusBadge";
import { ApplicationFormModal } from "../components/applications/ApplicationFormModal";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export const StudentDashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/applications/stats");
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = data?.stats || {
    totalApplications: 0,
    activePipeline: 0,
    offersAndOngoing: 0,
    verifiedCount: 0,
    totalLogs: 0,
    totalHoursLogged: 0,
  };

  return (
    <AppLayout
      title={`Welcome back, ${user?.name?.split(" ")[0] || "Student"}`}
      subtitle="Track your internship pipeline, verification status, and weekly progress"
      actions={
        <div className="flex items-center gap-2">
          <Link
            to="/drives"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Building2 className="w-4 h-4 text-blue-600" />
            Browse Drives
          </Link>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add Application
          </button>
        </div>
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
              title="Total Applications"
              value={stats.totalApplications}
              subtitle={`${stats.verifiedCount} coordinator-verified`}
              icon={Briefcase}
              accent="navy"
            />
            <StatCard
              title="Active Pipeline"
              value={stats.activePipeline}
              subtitle="Applied, Assessment & Interview"
              icon={TrendingUp}
              accent="blue"
            />
            <StatCard
              title="Offers & Ongoing"
              value={stats.offersAndOngoing}
              subtitle="Offered, Ongoing & Completed"
              icon={Award}
              accent="emerald"
            />
            <StatCard
              title="Hours Logged"
              value={stats.totalHoursLogged}
              subtitle={`${stats.totalLogs} weekly reports submitted`}
              icon={Clock}
              accent="indigo"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Application Funnel by Status
                  </h2>
                  <p className="text-xs text-slate-500">
                    Current distribution across internship stages
                  </p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.statusChartData || []} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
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
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Monthly Application Activity
                  </h2>
                  <p className="text-xs text-slate-500">Applications submitted over last 6 months</p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.monthlyTrend || []} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="applications"
                      stroke="#1e3a8a"
                      fill="#dbeafe"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
                <Link
                  to="/applications"
                  className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {data?.recentApplications?.length ? (
                <div className="divide-y divide-slate-100">
                  {data.recentApplications.map((app) => (
                    <div
                      key={app._id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {app.role}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {app.company} • {app.location || app.workMode}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={app.status} />
                        <StatusBadge status={app.verificationStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-slate-500">
                  No applications yet. Click &ldquo;Add Application&rdquo; to start tracking.
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Recent Weekly Logs</h2>
                <Link
                  to="/logs"
                  className="text-xs font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                >
                  Manage <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              {data?.recentLogs?.length ? (
                <div className="divide-y divide-slate-100">
                  {data.recentLogs.map((log) => (
                    <div key={log._id} className="px-5 py-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-blue-700">
                          Week {log.weekNumber} • {log.hoursWorked} hrs
                        </span>
                        <StatusBadge status={log.reviewStatus} />
                      </div>
                      <p className="text-sm text-slate-700 line-clamp-2">{log.summary}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-slate-500">
                  <CheckCircle2 className="w-6 h-6 text-slate-300 mx-auto mb-2" />
                  Submit weekly progress reports once your internship begins.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ApplicationFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadDashboard}
      />
    </AppLayout>
  );
};

const STATUS_STYLES = {
  Applied: "bg-slate-100 text-slate-700 border-slate-200",
  Assessment: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Interview: "bg-amber-50 text-amber-700 border-amber-200",
  Offered: "bg-sky-50 text-sky-700 border-sky-200",
  Ongoing: "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Needs Revision": "bg-rose-50 text-rose-700 border-rose-200",
  Submitted: "bg-slate-100 text-slate-700 border-slate-200",
  Reviewed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Needs Update": "bg-amber-50 text-amber-700 border-amber-200",
};

export const StatusBadge = ({ status }) => {
  const style = STATUS_STYLES[status] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      {status}
    </span>
  );
};

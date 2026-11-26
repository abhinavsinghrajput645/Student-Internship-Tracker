export const EmptyState = ({ icon: Icon, title, description, action }) => {
  return (
    <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
      {Icon && (
        <div className="mx-auto w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};

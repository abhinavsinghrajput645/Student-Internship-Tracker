import { useEffect, useState } from "react";
import { Plus, Trash2, Building, CalendarDays } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../api/client";

export const AcademicsAdminPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [error, setError] = useState("");

  const [deptForm, setDeptForm] = useState({ name: "", code: "", hodName: "" });
  const [batchForm, setBatchForm] = useState({
    name: "",
    graduationYear: "2027",
    department: "All Departments",
  });

  const loadMeta = async () => {
    setError("");
    try {
      const { data } = await api.get("/admin/meta");
      setDepartments(data.departments);
      setBatches(data.batches);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/admin/departments", deptForm);
      setDeptForm({ name: "", code: "", hodName: "" });
      loadMeta();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleAddBatch = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/admin/batches", batchForm);
      setBatchForm({ name: "", graduationYear: "2027", department: "All Departments" });
      loadMeta();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDeleteDept = async (id) => {
    try {
      await api.delete(`/admin/departments/${id}`);
      setDepartments((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDeleteBatch = async (id) => {
    try {
      await api.delete(`/admin/batches/${id}`);
      setBatches((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppLayout
      title="Department & Batch Management"
      subtitle="Configure academic departments and student graduation batches"
    >
      {error && (
        <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">Departments</h2>
          </div>

          <form onSubmit={handleAddDepartment} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Department Name"
              value={deptForm.name}
              onChange={(e) => setDeptForm((p) => ({ ...p, name: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Code (e.g. CSE)"
              value={deptForm.code}
              onChange={(e) => setDeptForm((p) => ({ ...p, code: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Add Dept
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {departments.map((d) => (
              <div key={d._id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {d.name}{" "}
                    <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {d.code}
                    </span>
                  </p>
                  {d.hodName && <p className="text-xs text-slate-500">HOD: {d.hodName}</p>}
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDept(d._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">Batches</h2>
          </div>

          <form onSubmit={handleAddBatch} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              placeholder="Batch (e.g. 2023-2027)"
              value={batchForm.name}
              onChange={(e) => setBatchForm((p) => ({ ...p, name: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <input
              type="number"
              required
              min={2020}
              max={2040}
              placeholder="Grad Year"
              value={batchForm.graduationYear}
              onChange={(e) => setBatchForm((p) => ({ ...p, graduationYear: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Add Batch
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {batches.map((b) => (
              <div key={b._id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{b.name}</p>
                  <p className="text-xs text-slate-500">
                    Class of {b.graduationYear} • {b.department}
                  </p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleDeleteBatch(b._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

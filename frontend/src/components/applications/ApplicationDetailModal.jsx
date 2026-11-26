import { useState } from "react";
import {
  Building2,
  MapPin,
  Calendar,
  ExternalLink,
  Upload,
  FileText,
  Award,
  Eye,
  CheckCircle2,
} from "lucide-react";
import { Modal } from "../common/Modal";
import { StatusBadge } from "../common/StatusBadge";
import api, { fetchAuthenticatedFile, getErrorMessage } from "../../api/client";

export const ApplicationDetailModal = ({
  isOpen,
  onClose,
  application,
  onDocumentUpdated,
  readOnly = false,
}) => {
  const [uploadingType, setUploadingType] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!application) return null;

  const handleUpload = async (docType, file) => {
    if (!file) return;
    setError("");
    setSuccessMsg("");
    setUploadingType(docType);

    try {
      const formData = new FormData();
      formData.append("document", file);

      const { data } = await api.post(
        `/applications/${application._id}/documents/${docType}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      setSuccessMsg(data.message);
      onDocumentUpdated?.(data.application);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploadingType("");
    }
  };

  const handleViewDoc = async (docType, originalName) => {
    setError("");
    try {
      await fetchAuthenticatedFile(
        `/applications/${application._id}/documents/${docType}`,
        originalName
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const renderDocSlot = (docType, label, Icon) => {
    const doc = application[docType];
    const isUploading = uploadingType === docType;

    return (
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-white border border-slate-200 text-blue-700 shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{label}</p>
              {doc ? (
                <p className="text-xs text-slate-600 truncate mt-0.5">
                  {doc.originalName} ({formatBytes(doc.size)})
                </p>
              ) : (
                <p className="text-xs text-slate-400 mt-0.5">No file uploaded yet (PDF/Image, max 5MB)</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {doc && (
              <button
                type="button"
                onClick={() => handleViewDoc(docType, doc.originalName)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <Eye className="w-3.5 h-3.5" />
                View
              </button>
            )}

            {!readOnly && (
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                {isUploading ? "Uploading..." : doc ? "Replace" : "Upload"}
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  disabled={isUploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    handleUpload(docType, file);
                  }}
                />
              </label>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${application.role} at ${application.company}`}
      subtitle="Application timeline, coordinator verification, and official documents"
    >
      <div className="space-y-5">
        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {successMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={application.status} />
          <StatusBadge status={application.verificationStatus} />
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {application.workMode}
          </span>
          {application.stipend && (
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              {application.stipend}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span>{application.company}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400" />
            <span>{application.location || "Not specified"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>
              Applied:{" "}
              {application.appliedDate
                ? new Date(application.appliedDate).toLocaleDateString()
                : "N/A"}
            </span>
          </div>
          {application.jobUrl && (
            <div className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-slate-400" />
              <a
                href={application.jobUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline truncate"
              >
                Job Posting Link
              </a>
            </div>
          )}
        </div>

        {application.coordinatorRemarks && (
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-800">
              Coordinator Remarks
            </p>
            <p className="text-sm text-slate-700 mt-1">{application.coordinatorRemarks}</p>
          </div>
        )}

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-900">Internship Documents</h4>
          {renderDocSlot("offerLetter", "Offer Letter", FileText)}
          {renderDocSlot("completionCertificate", "Completion Certificate", Award)}
        </div>

        {application.jobDescription && (
          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-1.5">Job Description</h4>
            <p className="text-sm text-slate-600 whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-200 max-h-44 overflow-y-auto">
              {application.jobDescription}
            </p>
          </div>
        )}

        {application.notes && (
          <div>
            <h4 className="text-sm font-semibold text-slate-900 mb-1.5">Personal Notes</h4>
            <p className="text-sm text-slate-600 whitespace-pre-line">{application.notes}</p>
          </div>
        )}
      </div>
    </Modal>
  );
};

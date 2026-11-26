import mongoose from "mongoose";

export const APPLICATION_STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Offered",
  "Ongoing",
  "Completed",
  "Rejected",
];

export const VERIFICATION_STATUSES = ["Pending", "Verified", "Needs Revision"];

const documentSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: [true, "Internship role is required"],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      default: "Remote",
      maxlength: 120,
    },
    workMode: {
      type: String,
      enum: ["Remote", "Onsite", "Hybrid"],
      default: "Hybrid",
    },
    stipend: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: "Applied",
      index: true,
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
    },
    jobDescription: {
      type: String,
      trim: true,
      default: "",
      maxlength: 15000,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 3000,
    },
    offerLetter: {
      type: documentSchema,
      default: null,
    },
    completionCertificate: {
      type: documentSchema,
      default: null,
    },
    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "Pending",
      index: true,
    },
    coordinatorRemarks: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ student: 1, status: 1 });
applicationSchema.index({ company: "text", role: "text", location: "text" });

export const Application = mongoose.model("Application", applicationSchema);

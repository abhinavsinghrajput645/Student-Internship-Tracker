import mongoose from "mongoose";

const driveSchema = new mongoose.Schema(
  {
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
    eligibleDepartments: {
      type: [String],
      default: ["All"],
    },
    eligibleBatchYear: {
      type: Number,
    },
    deadline: {
      type: Date,
    },
    applyUrl: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 8000,
    },
    status: {
      type: String,
      enum: ["Open", "Closed"],
      default: "Open",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export const Drive = mongoose.model("Drive", driveSchema);

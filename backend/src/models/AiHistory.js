import mongoose from "mongoose";

const aiHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    toolType: {
      type: String,
      enum: ["resume_analyzer", "interview_generator", "email_generator"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    inputSummary: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    result: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    modelUsed: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export const AiHistory = mongoose.model("AiHistory", aiHistorySchema);

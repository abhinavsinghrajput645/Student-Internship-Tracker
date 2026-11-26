import mongoose from "mongoose";

const weeklyLogSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: [true, "Internship application is required"],
      index: true,
    },
    weekNumber: {
      type: Number,
      required: [true, "Week number is required"],
      min: [1, "Week number must be at least 1"],
      max: [52, "Week number cannot exceed 52"],
    },
    weekStartDate: {
      type: Date,
      required: [true, "Week start date is required"],
    },
    weekEndDate: {
      type: Date,
      required: [true, "Week end date is required"],
    },
    hoursWorked: {
      type: Number,
      required: [true, "Hours worked is required"],
      min: [1, "Hours worked must be at least 1"],
      max: [100, "Hours worked cannot exceed 100"],
    },
    summary: {
      type: String,
      required: [true, "Weekly summary is required"],
      trim: true,
      maxlength: 2000,
    },
    tasksCompleted: {
      type: String,
      required: [true, "Tasks completed are required"],
      trim: true,
      maxlength: 3000,
    },
    learnings: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },
    challenges: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },
    mentorFeedback: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
    reviewStatus: {
      type: String,
      enum: ["Submitted", "Reviewed", "Needs Update"],
      default: "Submitted",
    },
  },
  {
    timestamps: true,
  }
);

weeklyLogSchema.index({ application: 1, weekNumber: 1 }, { unique: true });

export const WeeklyLog = mongoose.model("WeeklyLog", weeklyLogSchema);

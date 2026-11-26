import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Batch name is required (e.g., 2023-2027)"],
      unique: true,
      trim: true,
      maxlength: 50,
    },
    graduationYear: {
      type: Number,
      required: [true, "Graduation year is required"],
      min: 2020,
      max: 2040,
    },
    department: {
      type: String,
      trim: true,
      default: "All Departments",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Batch = mongoose.model("Batch", batchSchema);

import crypto from "crypto";
import { User, USER_ROLES } from "../models/User.js";
import { Department } from "../models/Department.js";
import { Batch } from "../models/Batch.js";
import { AppError } from "../middleware/errorHandler.js";

export const getAcademicMetadata = async (_req, res, next) => {
  try {
    const [departments, batches] = await Promise.all([
      Department.find().sort("name"),
      Batch.find().sort("-graduationYear name"),
    ]);
    res.json({ departments, batches });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, hodName = "", description = "" } = req.body;
    const department = await Department.create({ name, code, hodName, description });
    res.status(201).json({ message: "Department created.", department });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) throw new AppError("Department not found.", 404, "NOT_FOUND");
    res.json({ message: "Department deleted." });
  } catch (error) {
    next(error);
  }
};

export const createBatch = async (req, res, next) => {
  try {
    const { name, graduationYear, department = "All Departments", isActive = true } = req.body;
    const batch = await Batch.create({
      name,
      graduationYear: Number(graduationYear),
      department,
      isActive,
    });
    res.status(201).json({ message: "Batch created.", batch });
  } catch (error) {
    next(error);
  }
};

export const deleteBatch = async (req, res, next) => {
  try {
    const batch = await Batch.findByIdAndDelete(req.params.id);
    if (!batch) throw new AppError("Batch not found.", 404, "NOT_FOUND");
    res.json({ message: "Batch deleted." });
  } catch (error) {
    next(error);
  }
};

export const listAllUsers = async (req, res, next) => {
  try {
    const { role = "", search = "" } = req.query;
    const filter = {};
    if (role && role !== "All") filter.role = role;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { email: regex }, { department: regex }, { rollNumber: regex }];
    }

    const users = await User.find(filter).select("-resumeText").sort("-createdAt");
    res.json({ users: users.map((u) => u.toSafeObject()) });
  } catch (error) {
    next(error);
  }
};

export const updateUserRoleOrDepartment = async (req, res, next) => {
  try {
    const { role, department, batch } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError("User not found.", 404, "NOT_FOUND");

    if (role !== undefined) {
      if (!USER_ROLES.includes(role)) {
        throw new AppError("Invalid user role.", 400, "INVALID_ROLE");
      }
      user.role = role;
    }
    if (department !== undefined) user.department = department;
    if (batch !== undefined) user.batch = batch;

    await user.save();
    res.json({ message: "User permissions updated.", user: user.toSafeObject() });
  } catch (error) {
    next(error);
  }
};

export const generateUserResetToken = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) throw new AppError("User not found.", 404, "NOT_FOUND");

    const rawToken = crypto.randomBytes(16).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    res.json({
      message: `One-time reset token generated for ${user.email} (valid 30 minutes).`,
      resetToken: rawToken,
      expiresAt: user.resetPasswordExpires,
    });
  } catch (error) {
    next(error);
  }
};

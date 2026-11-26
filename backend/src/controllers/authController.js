import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../middleware/errorHandler.js";

const signToken = (user) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

export const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role = "student",
      rollNumber = "",
      department = "",
      graduationYear,
      phone = "",
      skills = [],
      coordinatorAccessCode = "",
    } = req.body;

    if (!name || !email || !password) {
      throw new AppError("Name, email, and password are required.", 400, "MISSING_FIELDS");
    }

    if (password.length < 6) {
      throw new AppError("Password must be at least 6 characters long.", 400, "WEAK_PASSWORD");
    }

    const normalizedRole = role === "coordinator" ? "coordinator" : "student";

    if (normalizedRole === "coordinator" && env.coordinatorAccessCode) {
      if (coordinatorAccessCode !== env.coordinatorAccessCode) {
        throw new AppError(
          "Invalid coordinator access code. Please contact your placement office.",
          403,
          "INVALID_COORDINATOR_CODE"
        );
      }
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      throw new AppError("An account with this email already exists.", 409, "EMAIL_EXISTS");
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === "string"
        ? skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

    const user = await User.create({
      name,
      email,
      password,
      role: normalizedRole,
      rollNumber,
      department,
      graduationYear: graduationYear ? Number(graduationYear) : undefined,
      phone,
      skills: normalizedSkills,
    });

    const token = signToken(user);

    res.status(201).json({
      message: "Account created successfully.",
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError("Email and password are required.", 400, "MISSING_CREDENTIALS");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user) {
      throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }

    const token = signToken(user);

    res.json({
      message: "Signed in successfully.",
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({
    user: req.user.toSafeObject(),
  });
};

export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      "name",
      "rollNumber",
      "department",
      "graduationYear",
      "phone",
      "bio",
      "resumeText",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (req.body.skills !== undefined) {
      updates.skills = Array.isArray(req.body.skills)
        ? req.body.skills.map((s) => String(s).trim()).filter(Boolean)
        : typeof req.body.skills === "string"
          ? req.body.skills.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
    }

    if (updates.graduationYear === "") {
      updates.graduationYear = undefined;
    } else if (updates.graduationYear !== undefined) {
      updates.graduationYear = Number(updates.graduationYear);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      message: "Profile updated successfully.",
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

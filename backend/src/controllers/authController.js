import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User, USER_ROLES, STAFF_ROLES } from "../models/User.js";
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
      batch = "",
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

    const normalizedRole = USER_ROLES.includes(role) ? role : "student";

    if (STAFF_ROLES.includes(normalizedRole) && env.coordinatorAccessCode) {
      if (coordinatorAccessCode !== env.coordinatorAccessCode) {
        throw new AppError(
          "Invalid staff access code. Please contact your Admin or placement office.",
          403,
          "INVALID_STAFF_CODE"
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
      batch,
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
      "batch",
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

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      throw new AppError(
        "Current password and new password are required.",
        400,
        "MISSING_FIELDS"
      );
    }
    if (newPassword.length < 6) {
      throw new AppError(
        "New password must be at least 6 characters long.",
        400,
        "WEAK_PASSWORD"
      );
    }

    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError("Current password is incorrect.", 401, "INVALID_PASSWORD");
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new AppError("Email address is required.", 400, "MISSING_EMAIL");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Do not disclose account existence in public forgot-password endpoint
      return res.json({
        message:
          "If an account exists for that email, contact your Admin for a password reset token or check your institutional reset instructions.",
      });
    }

    const rawToken = crypto.randomBytes(24).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    await user.save({ validateBeforeSave: false });

    const payload = {
      message:
        "Password reset request recorded. Ask your System Admin to share your one-time reset token (or use the token below in local/test mode).",
    };

    // Only expose token directly in non-production local/test environments
    if (env.nodeEnv !== "production") {
      payload.devResetToken = rawToken;
    }

    res.json(payload);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      throw new AppError("Reset token and new password are required.", 400, "MISSING_FIELDS");
    }
    if (newPassword.length < 6) {
      throw new AppError(
        "New password must be at least 6 characters long.",
        400,
        "WEAK_PASSWORD"
      );
    }

    const hashedToken = crypto.createHash("sha256").update(String(token).trim()).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!user) {
      throw new AppError("Reset token is invalid or has expired.", 400, "INVALID_RESET_TOKEN");
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password has been reset. You can now sign in with your new password." });
  } catch (error) {
    next(error);
  }
};

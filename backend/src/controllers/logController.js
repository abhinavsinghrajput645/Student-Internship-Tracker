import { WeeklyLog } from "../models/WeeklyLog.js";
import { Application } from "../models/Application.js";
import { STAFF_ROLES } from "../models/User.js";
import { AppError } from "../middleware/errorHandler.js";

export const getMyLogs = async (req, res, next) => {
  try {
    const { applicationId = "", reviewStatus = "" } = req.query;
    const filter = { student: req.user._id };

    if (applicationId && applicationId !== "All") {
      filter.application = applicationId;
    }
    if (reviewStatus && reviewStatus !== "All") {
      filter.reviewStatus = reviewStatus;
    }

    const logs = await WeeklyLog.find(filter)
      .populate("application", "company role status")
      .sort("-weekStartDate -weekNumber");

    res.json({ logs });
  } catch (error) {
    next(error);
  }
};

export const createLog = async (req, res, next) => {
  try {
    const {
      applicationId,
      weekNumber,
      weekStartDate,
      weekEndDate,
      hoursWorked,
      summary,
      tasksCompleted,
      learnings,
      challenges,
    } = req.body;

    const application = await Application.findById(applicationId);
    if (!application) {
      throw new AppError("Selected internship application does not exist.", 404, "APP_NOT_FOUND");
    }

    if (application.student.toString() !== req.user._id.toString()) {
      throw new AppError("You can only log progress for your own internships.", 403, "FORBIDDEN");
    }

    if (new Date(weekEndDate) < new Date(weekStartDate)) {
      throw new AppError("Week end date cannot be earlier than week start date.", 400, "INVALID_DATE_RANGE");
    }

    const log = await WeeklyLog.create({
      student: req.user._id,
      application: applicationId,
      weekNumber: Number(weekNumber),
      weekStartDate,
      weekEndDate,
      hoursWorked: Number(hoursWorked),
      summary,
      tasksCompleted,
      learnings,
      challenges,
    });

    await log.populate("application", "company role status");

    res.status(201).json({
      message: "Weekly progress log submitted.",
      log,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLog = async (req, res, next) => {
  try {
    const log = await WeeklyLog.findById(req.params.id);
    if (!log) {
      throw new AppError("Weekly log not found.", 404, "NOT_FOUND");
    }

    if (log.student.toString() !== req.user._id.toString()) {
      throw new AppError("You can only edit your own weekly logs.", 403, "FORBIDDEN");
    }

    const editable = [
      "weekNumber",
      "weekStartDate",
      "weekEndDate",
      "hoursWorked",
      "summary",
      "tasksCompleted",
      "learnings",
      "challenges",
    ];

    for (const field of editable) {
      if (req.body[field] !== undefined) {
        log[field] =
          field === "weekNumber" || field === "hoursWorked"
            ? Number(req.body[field])
            : req.body[field];
      }
    }

    if (new Date(log.weekEndDate) < new Date(log.weekStartDate)) {
      throw new AppError("Week end date cannot be earlier than week start date.", 400, "INVALID_DATE_RANGE");
    }

    if (log.reviewStatus === "Needs Update") {
      log.reviewStatus = "Submitted";
    }

    await log.save();
    await log.populate("application", "company role status");

    res.json({
      message: "Weekly log updated.",
      log,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLog = async (req, res, next) => {
  try {
    const log = await WeeklyLog.findById(req.params.id);
    if (!log) {
      throw new AppError("Weekly log not found.", 404, "NOT_FOUND");
    }

    if (
      !STAFF_ROLES.includes(req.user.role) &&
      log.student.toString() !== req.user._id.toString()
    ) {
      throw new AppError("You cannot delete this weekly log.", 403, "FORBIDDEN");
    }

    await log.deleteOne();
    res.json({ message: "Weekly log deleted." });
  } catch (error) {
    next(error);
  }
};

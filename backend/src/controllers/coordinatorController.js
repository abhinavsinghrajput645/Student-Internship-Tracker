import { User } from "../models/User.js";
import { Application, APPLICATION_STATUSES, VERIFICATION_STATUSES } from "../models/Application.js";
import { WeeklyLog } from "../models/WeeklyLog.js";
import { AppError } from "../middleware/errorHandler.js";

export const getCoordinatorAnalytics = async (_req, res, next) => {
  try {
    const [students, applications, logs] = await Promise.all([
      User.find({ role: "student" }).select("-resumeText"),
      Application.find()
        .populate("student", "name email rollNumber department graduationYear")
        .sort("-updatedAt"),
      WeeklyLog.find(),
    ]);

    const statusCounts = APPLICATION_STATUSES.reduce((acc, st) => {
      acc[st] = 0;
      return acc;
    }, {});

    const verificationCounts = VERIFICATION_STATUSES.reduce((acc, st) => {
      acc[st] = 0;
      return acc;
    }, {});

    const departmentMap = new Map();
    const placedStudents = new Set();

    for (const student of students) {
      const dept = student.department?.trim() || "Unspecified";
      if (!departmentMap.has(dept)) {
        departmentMap.set(dept, { department: dept, students: 0, applications: 0, placed: 0 });
      }
      departmentMap.get(dept).students += 1;
    }

    for (const app of applications) {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status] += 1;
      }
      if (verificationCounts[app.verificationStatus] !== undefined) {
        verificationCounts[app.verificationStatus] += 1;
      }

      const dept = app.student?.department?.trim() || "Unspecified";
      if (!departmentMap.has(dept)) {
        departmentMap.set(dept, { department: dept, students: 0, applications: 0, placed: 0 });
      }
      departmentMap.get(dept).applications += 1;

      if (["Offered", "Ongoing", "Completed"].includes(app.status) && app.student?._id) {
        placedStudents.add(app.student._id.toString());
      }
    }

    // Count placed students per department
    for (const student of students) {
      if (placedStudents.has(student._id.toString())) {
        const dept = student.department?.trim() || "Unspecified";
        if (departmentMap.has(dept)) {
          departmentMap.get(dept).placed += 1;
        }
      }
    }

    const totalHoursLogged = logs.reduce((sum, l) => sum + (l.hoursWorked || 0), 0);

    res.json({
      overview: {
        totalStudents: students.length,
        placedStudentsCount: placedStudents.size,
        totalApplications: applications.length,
        pendingVerifications: verificationCounts.Pending,
        verifiedApplications: verificationCounts.Verified,
        activeInternships: statusCounts.Ongoing,
        completedInternships: statusCounts.Completed,
        totalLogs: logs.length,
        totalHoursLogged,
      },
      statusChartData: APPLICATION_STATUSES.map((name) => ({
        name,
        count: statusCounts[name],
      })),
      verificationChartData: VERIFICATION_STATUSES.map((name) => ({
        name,
        count: verificationCounts[name],
      })),
      departmentBreakdown: Array.from(departmentMap.values()),
      recentApplications: applications.slice(0, 6),
    });
  } catch (error) {
    next(error);
  }
};

export const listAllApplications = async (req, res, next) => {
  try {
    const {
      search = "",
      status = "",
      verificationStatus = "",
      department = "",
      hasDocuments = "",
    } = req.query;

    const filter = {};
    if (status && status !== "All") filter.status = status;
    if (verificationStatus && verificationStatus !== "All") {
      filter.verificationStatus = verificationStatus;
    }

    if (hasDocuments === "offer") {
      filter["offerLetter.filename"] = { $exists: true, $ne: null };
    } else if (hasDocuments === "certificate") {
      filter["completionCertificate.filename"] = { $exists: true, $ne: null };
    }

    let applications = await Application.find(filter)
      .populate("student", "name email rollNumber department graduationYear phone")
      .populate("verifiedBy", "name email")
      .sort("-updatedAt");

    if (department && department !== "All") {
      applications = applications.filter(
        (app) => (app.student?.department || "Unspecified").toLowerCase() === department.toLowerCase()
      );
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      applications = applications.filter((app) => {
        return (
          app.company.toLowerCase().includes(q) ||
          app.role.toLowerCase().includes(q) ||
          (app.student?.name || "").toLowerCase().includes(q) ||
          (app.student?.rollNumber || "").toLowerCase().includes(q) ||
          (app.student?.email || "").toLowerCase().includes(q)
        );
      });
    }

    res.json({ applications });
  } catch (error) {
    next(error);
  }
};

export const verifyApplication = async (req, res, next) => {
  try {
    const { verificationStatus, coordinatorRemarks = "" } = req.body;
    if (!VERIFICATION_STATUSES.includes(verificationStatus)) {
      throw new AppError("Invalid verification status.", 400, "INVALID_STATUS");
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      throw new AppError("Application not found.", 404, "NOT_FOUND");
    }

    application.verificationStatus = verificationStatus;
    application.coordinatorRemarks = coordinatorRemarks;
    application.verifiedBy = req.user._id;
    application.verifiedAt = new Date();

    await application.save();
    await application.populate("student", "name email rollNumber department graduationYear");
    await application.populate("verifiedBy", "name email");

    res.json({
      message: `Application marked as ${verificationStatus}.`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

export const listStudents = async (req, res, next) => {
  try {
    const { search = "", department = "" } = req.query;

    const filter = { role: "student" };
    if (department && department !== "All") {
      filter.department = department;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { email: regex }, { rollNumber: regex }, { department: regex }];
    }

    const students = await User.find(filter).select("-resumeText").sort("name");
    const studentIds = students.map((s) => s._id);

    const [applications, logs] = await Promise.all([
      Application.find({ student: { $in: studentIds } }),
      WeeklyLog.find({ student: { $in: studentIds } }),
    ]);

    const appByStudent = new Map();
    for (const app of applications) {
      const sid = app.student.toString();
      if (!appByStudent.has(sid)) appByStudent.set(sid, []);
      appByStudent.get(sid).push(app);
    }

    const logsByStudent = new Map();
    for (const log of logs) {
      const sid = log.student.toString();
      if (!logsByStudent.has(sid)) logsByStudent.set(sid, []);
      logsByStudent.get(sid).push(log);
    }

    const enrichedStudents = students.map((student) => {
      const sid = student._id.toString();
      const sApps = appByStudent.get(sid) || [];
      const sLogs = logsByStudent.get(sid) || [];
      return {
        ...student.toSafeObject(),
        stats: {
          totalApplications: sApps.length,
          verifiedCount: sApps.filter((a) => a.verificationStatus === "Verified").length,
          ongoingOrCompleted: sApps.filter((a) => ["Ongoing", "Completed", "Offered"].includes(a.status)).length,
          totalLogs: sLogs.length,
          totalHours: sLogs.reduce((sum, l) => sum + (l.hoursWorked || 0), 0),
        },
      };
    });

    res.json({ students: enrichedStudents });
  } catch (error) {
    next(error);
  }
};

export const getStudentDetailForCoordinator = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: "student" });
    if (!student) {
      throw new AppError("Student not found.", 404, "NOT_FOUND");
    }

    const [applications, logs] = await Promise.all([
      Application.find({ student: student._id }).sort("-updatedAt"),
      WeeklyLog.find({ student: student._id })
        .populate("application", "company role status")
        .sort("-weekStartDate -weekNumber"),
    ]);

    res.json({
      student: student.toSafeObject(),
      applications,
      logs,
    });
  } catch (error) {
    next(error);
  }
};

export const reviewStudentLog = async (req, res, next) => {
  try {
    const { reviewStatus, mentorFeedback = "" } = req.body;
    if (!["Submitted", "Reviewed", "Needs Update"].includes(reviewStatus)) {
      throw new AppError("Invalid review status.", 400, "INVALID_STATUS");
    }

    const log = await WeeklyLog.findById(req.params.id);
    if (!log) {
      throw new AppError("Weekly log not found.", 404, "NOT_FOUND");
    }

    log.reviewStatus = reviewStatus;
    log.mentorFeedback = mentorFeedback;
    await log.save();
    await log.populate("application", "company role status");

    res.json({
      message: `Weekly log marked as ${reviewStatus}.`,
      log,
    });
  } catch (error) {
    next(error);
  }
};

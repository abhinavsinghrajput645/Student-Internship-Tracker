import fs from "fs";
import path from "path";
import { Application, APPLICATION_STATUSES } from "../models/Application.js";
import { WeeklyLog } from "../models/WeeklyLog.js";
import { STAFF_ROLES } from "../models/User.js";
import { AppError } from "../middleware/errorHandler.js";
import { UPLOADS_DIR } from "../middleware/upload.js";

const removeFileIfExists = (filename) => {
  if (!filename) return;
  const fullPath = path.join(UPLOADS_DIR, path.basename(filename));
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

export const getMyApplications = async (req, res, next) => {
  try {
    const { search = "", status = "", verificationStatus = "", workMode = "", sort = "-updatedAt" } = req.query;

    const filter = { student: req.user._id };

    if (status && status !== "All") {
      filter.status = status;
    }
    if (verificationStatus && verificationStatus !== "All") {
      filter.verificationStatus = verificationStatus;
    }
    if (workMode && workMode !== "All") {
      filter.workMode = workMode;
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
    }

    const allowedSorts = new Set(["-updatedAt", "updatedAt", "-appliedDate", "appliedDate", "company", "-company"]);
    const sortOption = allowedSorts.has(sort) ? sort : "-updatedAt";

    const applications = await Application.find(filter).sort(sortOption);

    res.json({ applications });
  } catch (error) {
    next(error);
  }
};

export const getStudentDashboardStats = async (req, res, next) => {
  try {
    const studentId = req.user._id;

    const [applications, logs] = await Promise.all([
      Application.find({ student: studentId }).sort("-updatedAt"),
      WeeklyLog.find({ student: studentId }).sort("-weekStartDate"),
    ]);

    const statusCounts = APPLICATION_STATUSES.reduce((acc, st) => {
      acc[st] = 0;
      return acc;
    }, {});

    let verifiedCount = 0;
    let pendingVerificationCount = 0;

    for (const app of applications) {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status] += 1;
      }
      if (app.verificationStatus === "Verified") verifiedCount += 1;
      if (app.verificationStatus === "Pending") pendingVerificationCount += 1;
    }

    const totalHoursLogged = logs.reduce((sum, log) => sum + (log.hoursWorked || 0), 0);

    // Monthly trend for the past 6 months
    const monthlyMap = new Map();
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("en-US", { month: "short" });
      monthlyMap.set(key, { month: label, applications: 0 });
    }

    for (const app of applications) {
      const d = new Date(app.appliedDate || app.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap.has(key)) {
        monthlyMap.get(key).applications += 1;
      }
    }

    const statusChartData = APPLICATION_STATUSES.map((status) => ({
      name: status,
      count: statusCounts[status],
    }));

    res.json({
      stats: {
        totalApplications: applications.length,
        activePipeline:
          statusCounts.Applied + statusCounts.Assessment + statusCounts.Interview,
        offersAndOngoing:
          statusCounts.Offered + statusCounts.Ongoing + statusCounts.Completed,
        verifiedCount,
        pendingVerificationCount,
        totalLogs: logs.length,
        totalHoursLogged,
      },
      statusCounts,
      statusChartData,
      monthlyTrend: Array.from(monthlyMap.values()),
      recentApplications: applications.slice(0, 5),
      recentLogs: logs.slice(0, 4),
    });
  } catch (error) {
    next(error);
  }
};

export const createApplication = async (req, res, next) => {
  try {
    const {
      company,
      role,
      location,
      workMode,
      stipend,
      status,
      appliedDate,
      startDate,
      endDate,
      jobUrl,
      jobDescription,
      notes,
    } = req.body;

    const application = await Application.create({
      student: req.user._id,
      company,
      role,
      location,
      workMode,
      stipend,
      status,
      appliedDate: appliedDate || Date.now(),
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      jobUrl,
      jobDescription,
      notes,
    });

    res.status(201).json({
      message: "Internship application added.",
      application,
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate("student", "name email rollNumber department graduationYear skills")
      .populate("verifiedBy", "name email");

    if (!application) {
      throw new AppError("Internship application not found.", 404, "NOT_FOUND");
    }

    if (
      !STAFF_ROLES.includes(req.user.role) &&
      application.student._id.toString() !== req.user._id.toString()
    ) {
      throw new AppError("You do not have access to this application.", 403, "FORBIDDEN");
    }

    res.json({ application });
  } catch (error) {
    next(error);
  }
};

export const updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      throw new AppError("Internship application not found.", 404, "NOT_FOUND");
    }

    if (application.student.toString() !== req.user._id.toString()) {
      throw new AppError("You can only edit your own applications.", 403, "FORBIDDEN");
    }

    const editableFields = [
      "company",
      "role",
      "location",
      "workMode",
      "stipend",
      "status",
      "appliedDate",
      "startDate",
      "endDate",
      "jobUrl",
      "jobDescription",
      "notes",
    ];

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        if ((field === "startDate" || field === "endDate") && req.body[field] === "") {
          application[field] = undefined;
        } else {
          application[field] = req.body[field];
        }
      }
    }

    // If student updates details after "Needs Revision", reset verification to Pending
    if (application.verificationStatus === "Needs Revision") {
      application.verificationStatus = "Pending";
    }

    await application.save();

    res.json({
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      throw new AppError("Internship application not found.", 404, "NOT_FOUND");
    }

    if (
      !STAFF_ROLES.includes(req.user.role) &&
      application.student.toString() !== req.user._id.toString()
    ) {
      throw new AppError("You cannot delete this application.", 403, "FORBIDDEN");
    }

    removeFileIfExists(application.offerLetter?.filename);
    removeFileIfExists(application.completionCertificate?.filename);

    await WeeklyLog.deleteMany({ application: application._id });
    await application.deleteOne();

    res.json({ message: "Application and related logs deleted." });
  } catch (error) {
    next(error);
  }
};

export const uploadApplicationDocument = async (req, res, next) => {
  try {
    const { id, docType } = req.params;
    if (!["offerLetter", "completionCertificate"].includes(docType)) {
      if (req.file) removeFileIfExists(req.file.filename);
      throw new AppError("Invalid document type. Use offerLetter or completionCertificate.", 400, "INVALID_DOC_TYPE");
    }

    if (!req.file) {
      throw new AppError("Please select a file to upload (PDF, PNG, JPG, WEBP).", 400, "FILE_REQUIRED");
    }

    const application = await Application.findById(id);
    if (!application) {
      removeFileIfExists(req.file.filename);
      throw new AppError("Internship application not found.", 404, "NOT_FOUND");
    }

    if (application.student.toString() !== req.user._id.toString()) {
      removeFileIfExists(req.file.filename);
      throw new AppError("You can only upload documents for your own applications.", 403, "FORBIDDEN");
    }

    // Remove previous document of same type if replacing
    if (application[docType]?.filename) {
      removeFileIfExists(application[docType].filename);
    }

    application[docType] = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedAt: new Date(),
    };

    if (application.verificationStatus === "Needs Revision") {
      application.verificationStatus = "Pending";
    }

    await application.save();

    res.json({
      message: `${docType === "offerLetter" ? "Offer letter" : "Completion certificate"} uploaded successfully.`,
      application,
    });
  } catch (error) {
    next(error);
  }
};

export const downloadApplicationDocument = async (req, res, next) => {
  try {
    const { id, docType } = req.params;
    if (!["offerLetter", "completionCertificate"].includes(docType)) {
      throw new AppError("Invalid document type.", 400, "INVALID_DOC_TYPE");
    }

    const application = await Application.findById(id);
    if (!application) {
      throw new AppError("Internship application not found.", 404, "NOT_FOUND");
    }

    if (
      !STAFF_ROLES.includes(req.user.role) &&
      application.student.toString() !== req.user._id.toString()
    ) {
      throw new AppError("You do not have permission to view this document.", 403, "FORBIDDEN");
    }

    const doc = application[docType];
    if (!doc || !doc.filename) {
      throw new AppError("Document has not been uploaded yet.", 404, "DOC_NOT_FOUND");
    }

    const filePath = path.join(UPLOADS_DIR, path.basename(doc.filename));
    if (!fs.existsSync(filePath)) {
      throw new AppError(
        "Document file is no longer available on the server storage.",
        404,
        "FILE_MISSING"
      );
    }

    res.setHeader("Content-Type", doc.mimeType || "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(doc.originalName || doc.filename)}"`
    );
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

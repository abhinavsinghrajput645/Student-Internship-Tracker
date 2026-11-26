import { Drive } from "../models/Drive.js";
import { Application } from "../models/Application.js";
import { AppError } from "../middleware/errorHandler.js";

export const listDrives = async (req, res, next) => {
  try {
    const { status = "", search = "" } = req.query;
    const filter = {};
    if (status && status !== "All") filter.status = status;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
    }

    const drives = await Drive.find(filter)
      .populate("postedBy", "name role")
      .sort("-createdAt");

    res.json({ drives });
  } catch (error) {
    next(error);
  }
};

export const createDrive = async (req, res, next) => {
  try {
    const {
      company,
      role,
      location,
      workMode,
      stipend,
      eligibleDepartments,
      eligibleBatchYear,
      deadline,
      applyUrl,
      description,
      status,
    } = req.body;

    const depts = Array.isArray(eligibleDepartments)
      ? eligibleDepartments.filter(Boolean)
      : typeof eligibleDepartments === "string"
        ? eligibleDepartments.split(",").map((d) => d.trim()).filter(Boolean)
        : ["All"];

    const drive = await Drive.create({
      company,
      role,
      location,
      workMode,
      stipend,
      eligibleDepartments: depts.length ? depts : ["All"],
      eligibleBatchYear: eligibleBatchYear ? Number(eligibleBatchYear) : undefined,
      deadline: deadline || undefined,
      applyUrl,
      description,
      status: status || "Open",
      postedBy: req.user._id,
    });

    await drive.populate("postedBy", "name role");
    res.status(201).json({ message: "Internship drive published.", drive });
  } catch (error) {
    next(error);
  }
};

export const updateDriveStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["Open", "Closed"].includes(status)) {
      throw new AppError("Invalid drive status.", 400, "INVALID_STATUS");
    }

    const drive = await Drive.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("postedBy", "name role");

    if (!drive) throw new AppError("Drive not found.", 404, "NOT_FOUND");
    res.json({ message: `Drive marked as ${status}.`, drive });
  } catch (error) {
    next(error);
  }
};

export const deleteDrive = async (req, res, next) => {
  try {
    const drive = await Drive.findByIdAndDelete(req.params.id);
    if (!drive) throw new AppError("Drive not found.", 404, "NOT_FOUND");
    res.json({ message: "Internship drive deleted." });
  } catch (error) {
    next(error);
  }
};

export const applyToDrive = async (req, res, next) => {
  try {
    const drive = await Drive.findById(req.params.id);
    if (!drive) throw new AppError("Internship drive not found.", 404, "NOT_FOUND");
    if (drive.status !== "Open") {
      throw new AppError("This placement drive is closed.", 400, "DRIVE_CLOSED");
    }

    const existing = await Application.findOne({
      student: req.user._id,
      company: drive.company,
      role: drive.role,
    });

    if (existing) {
      throw new AppError(
        "You have already tracked an application for this company and role.",
        409,
        "ALREADY_APPLIED"
      );
    }

    const application = await Application.create({
      student: req.user._id,
      company: drive.company,
      role: drive.role,
      location: drive.location,
      workMode: drive.workMode,
      stipend: drive.stipend,
      status: "Applied",
      jobUrl: drive.applyUrl,
      jobDescription: drive.description,
      notes: "Applied through Campus TPO Internship Drive.",
    });

    res.status(201).json({
      message: "Added to your Internship Applications as Applied.",
      application,
    });
  } catch (error) {
    next(error);
  }
};

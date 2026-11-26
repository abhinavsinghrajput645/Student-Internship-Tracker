import {
  getAiStatus,
  analyzeResumeWithLangChain,
  generateInterviewWithLangChain,
  generateEmailWithLangChain,
} from "../services/langchainService.js";
import { AiHistory } from "../models/AiHistory.js";
import { AppError } from "../middleware/errorHandler.js";

export const aiStatus = (_req, res) => {
  res.json(getAiStatus());
};

export const analyzeResume = async (req, res, next) => {
  try {
    const { resumeText, jobDescription, targetRole = "" } = req.body;

    if (!resumeText || resumeText.trim().length < 30) {
      throw new AppError(
        "Please provide at least 30 characters of resume text for meaningful analysis.",
        400,
        "INVALID_INPUT"
      );
    }
    if (!jobDescription || jobDescription.trim().length < 30) {
      throw new AppError(
        "Please provide at least 30 characters of job description text.",
        400,
        "INVALID_INPUT"
      );
    }

    const { result, modelUsed } = await analyzeResumeWithLangChain({
      resumeText: resumeText.trim(),
      jobDescription: jobDescription.trim(),
      targetRole: targetRole.trim(),
    });

    const record = await AiHistory.create({
      user: req.user._id,
      toolType: "resume_analyzer",
      title: targetRole.trim() || "Resume vs Job Description Analysis",
      inputSummary: {
        targetRole: targetRole.trim(),
        resumeLength: resumeText.trim().length,
        jdLength: jobDescription.trim().length,
      },
      result,
      modelUsed,
    });

    res.json({
      analysis: result,
      modelUsed,
      historyId: record._id,
    });
  } catch (error) {
    next(error);
  }
};

export const generateInterview = async (req, res, next) => {
  try {
    const {
      role,
      company = "",
      jobDescription = "",
      difficulty = "Mixed",
      questionCount = 6,
    } = req.body;

    if (!role || role.trim().length < 2) {
      throw new AppError("Internship role is required.", 400, "INVALID_INPUT");
    }

    const safeCount = Math.min(Math.max(Number(questionCount) || 6, 3), 10);

    const { result, modelUsed } = await generateInterviewWithLangChain({
      role: role.trim(),
      company: company.trim(),
      jobDescription: jobDescription.trim(),
      difficulty,
      questionCount: safeCount,
    });

    const record = await AiHistory.create({
      user: req.user._id,
      toolType: "interview_generator",
      title: company.trim() ? `${role.trim()} @ ${company.trim()}` : role.trim(),
      inputSummary: { role: role.trim(), company: company.trim(), difficulty, questionCount: safeCount },
      result,
      modelUsed,
    });

    res.json({
      interviewPrep: result,
      modelUsed,
      historyId: record._id,
    });
  } catch (error) {
    next(error);
  }
};

export const generateEmail = async (req, res, next) => {
  try {
    const {
      emailType = "Application Email",
      role,
      company,
      recipientName = "",
      studentBackground = "",
      tone = "Professional & Enthusiastic",
      additionalContext = "",
    } = req.body;

    if (!role || !company) {
      throw new AppError("Target role and company name are required.", 400, "INVALID_INPUT");
    }

    const defaultBackground =
      studentBackground.trim() ||
      [
        req.user.department ? `Department: ${req.user.department}` : "",
        req.user.graduationYear ? `Graduation Year: ${req.user.graduationYear}` : "",
        req.user.skills?.length ? `Skills: ${req.user.skills.join(", ")}` : "",
        req.user.bio || "",
      ]
        .filter(Boolean)
        .join(". ");

    const { result, modelUsed } = await generateEmailWithLangChain({
      emailType,
      role: role.trim(),
      company: company.trim(),
      recipientName: recipientName.trim(),
      studentName: req.user.name,
      studentBackground: defaultBackground,
      tone,
      additionalContext: additionalContext.trim(),
    });

    const record = await AiHistory.create({
      user: req.user._id,
      toolType: "email_generator",
      title: `${emailType}: ${role.trim()} @ ${company.trim()}`,
      inputSummary: { emailType, role: role.trim(), company: company.trim(), tone },
      result,
      modelUsed,
    });

    res.json({
      email: result,
      modelUsed,
      historyId: record._id,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyAiHistory = async (req, res, next) => {
  try {
    const { toolType = "" } = req.query;
    const filter = { user: req.user._id };
    if (toolType && toolType !== "all") {
      filter.toolType = toolType;
    }

    const history = await AiHistory.find(filter).sort("-createdAt").limit(20);
    res.json({ history });
  } catch (error) {
    next(error);
  }
};

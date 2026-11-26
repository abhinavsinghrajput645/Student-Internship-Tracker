import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";

const resumeAnalysisSchema = z.object({
  matchScore: z
    .number()
    .min(0)
    .max(100)
    .describe("Estimated percentage match between the resume and job description (0-100)"),
  summary: z
    .string()
    .describe("Concise 2-3 sentence overall evaluation of candidate fit for this internship"),
  matchingSkills: z
    .array(z.string())
    .describe("Skills, tools, or experiences found in the resume that align with the job description"),
  missingSkills: z
    .array(z.string())
    .describe("Important skills, keywords, or requirements from the job description missing or weak in the resume"),
  improvementSuggestions: z
    .array(z.string())
    .describe("Actionable, specific suggestions to tailor the resume for this internship"),
  atsKeywordsToAdd: z
    .array(z.string())
    .describe("High-impact keywords from the job description the student should incorporate authentically"),
});

const interviewPrepSchema = z.object({
  roleOverview: z
    .string()
    .describe("Brief 2-sentence overview of what interviewers typically look for in this internship role"),
  questions: z
    .array(
      z.object({
        question: z.string().describe("Interview question tailored to the role"),
        category: z
          .enum(["Technical", "Behavioral", "Role-Specific", "System / Problem Solving"])
          .describe("Category of the interview question"),
        difficulty: z.enum(["Easy", "Medium", "Hard"]).describe("Difficulty level"),
        suggestedAnswer: z
          .string()
          .describe("Well-structured sample answer using concrete reasoning or STAR method"),
        keyPointsToHighlight: z
          .array(z.string())
          .describe("2-3 bullet points the student should make sure to mention"),
      })
    )
    .describe("List of generated interview questions and suggested answers"),
});

const emailGeneratorSchema = z.object({
  subject: z.string().describe("Concise, professional email subject line"),
  body: z.string().describe("Complete email body ready to review and send, with clear placeholders if needed"),
  sendingTips: z
    .array(z.string())
    .describe("2-3 practical tips on timing, attachments, or personalization before sending"),
});

export const getAiStatus = () => {
  const configured = Boolean(env.geminiApiKey && env.geminiApiKey.trim().length > 0);
  return {
    configured,
    provider: "LangChain.js + Google Gemini",
    model: env.geminiModel,
    message: configured
      ? "Gemini AI integration is configured and ready."
      : "GEMINI_API_KEY is not configured. Add it to backend/.env to enable AI features.",
  };
};

const createGeminiModel = (temperature = 0.3) => {
  if (!env.geminiApiKey || !env.geminiApiKey.trim()) {
    throw new AppError(
      "AI features are currently unavailable because GEMINI_API_KEY is not configured in the server environment.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  return new ChatGoogleGenerativeAI({
    model: env.geminiModel,
    apiKey: env.geminiApiKey.trim(),
    temperature,
  });
};

const handleGeminiError = (error) => {
  if (error instanceof AppError) throw error;

  const rawMessage = error?.message || "Failed to generate AI response from Gemini.";
  const lower = rawMessage.toLowerCase();

  if (lower.includes("api_key") || lower.includes("api key") || lower.includes("permission_denied") || lower.includes("401") || lower.includes("403")) {
    throw new AppError(
      "Google Gemini API authentication failed. Please verify your GEMINI_API_KEY.",
      503,
      "AI_AUTH_ERROR"
    );
  }
  if (lower.includes("429") || lower.includes("quota") || lower.includes("rate limit")) {
    throw new AppError(
      "Google Gemini API rate limit or quota reached. Please try again in a moment.",
      429,
      "AI_RATE_LIMIT"
    );
  }

  throw new AppError(
    `AI generation failed: ${rawMessage}`,
    502,
    "AI_PROVIDER_ERROR"
  );
};

export const analyzeResumeWithLangChain = async ({ resumeText, jobDescription, targetRole = "" }) => {
  const model = createGeminiModel(0.2);
  const structuredModel = model.withStructuredOutput(resumeAnalysisSchema);

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are an experienced technical campus recruiter and career advisor helping college students apply for internships. Analyze the student's resume against the target internship job description accurately and constructively. Never invent skills the candidate did not list.",
    ],
    [
      "human",
      `Target Role (if provided): {targetRole}

Resume Text:
{resumeText}

Job Description:
{jobDescription}

Provide an honest match score, matching skills, missing skills, ATS keywords to add, and concrete resume improvement suggestions.`,
    ],
  ]);

  try {
    const chain = prompt.pipe(structuredModel);
    const result = await chain.invoke({
      targetRole: targetRole || "Student Internship",
      resumeText,
      jobDescription,
    });
    return { result, modelUsed: env.geminiModel };
  } catch (error) {
    handleGeminiError(error);
  }
};

export const generateInterviewWithLangChain = async ({
  role,
  company = "",
  jobDescription = "",
  difficulty = "Mixed",
  questionCount = 6,
}) => {
  const model = createGeminiModel(0.4);
  const structuredModel = model.withStructuredOutput(interviewPrepSchema);

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are a senior hiring manager and internship interviewer. Generate realistic, practical interview questions and strong sample answers tailored to a college student applying for the specified internship.",
    ],
    [
      "human",
      `Internship Role: {role}
Company: {company}
Difficulty Focus: {difficulty}
Number of Questions: {questionCount}
Job Description / Context:
{jobDescription}

Generate exactly {questionCount} well-rounded interview questions with suggested answers and key talking points.`,
    ],
  ]);

  try {
    const chain = prompt.pipe(structuredModel);
    const result = await chain.invoke({
      role,
      company: company || "Not specified",
      difficulty,
      questionCount: Number(questionCount) || 6,
      jobDescription: jobDescription || "Standard internship expectations for this role.",
    });
    return { result, modelUsed: env.geminiModel };
  } catch (error) {
    handleGeminiError(error);
  }
};

export const generateEmailWithLangChain = async ({
  emailType,
  role,
  company,
  recipientName = "",
  studentName,
  studentBackground = "",
  tone = "Professional & Enthusiastic",
  additionalContext = "",
}) => {
  const model = createGeminiModel(0.45);
  const structuredModel = model.withStructuredOutput(emailGeneratorSchema);

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are a professional career coach helping university students write concise, impactful internship emails that get responses from recruiters and hiring managers. Avoid generic fluff and keep emails scannable.",
    ],
    [
      "human",
      `Email Purpose: {emailType}
Student Name: {studentName}
Target Role: {role}
Company: {company}
Recipient Name / Title: {recipientName}
Desired Tone: {tone}
Student Background / Highlights:
{studentBackground}
Additional Context:
{additionalContext}

Write a ready-to-send subject line, email body, and brief sending tips.`,
    ],
  ]);

  try {
    const chain = prompt.pipe(structuredModel);
    const result = await chain.invoke({
      emailType,
      studentName,
      role,
      company,
      recipientName: recipientName || "Hiring Team",
      tone,
      studentBackground: studentBackground || "College student seeking internship experience.",
      additionalContext: additionalContext || "None provided.",
    });
    return { result, modelUsed: env.geminiModel };
  } catch (error) {
    handleGeminiError(error);
  }
};

import { useEffect, useState } from "react";
import {
  FileSearch,
  MessageSquareText,
  Mail,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
  Copy,
  Check,
  History,
} from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

const TABS = [
  { id: "resume", label: "AI Resume Analyzer", icon: FileSearch },
  { id: "interview", label: "AI Interview Generator", icon: MessageSquareText },
  { id: "email", label: "AI Email Generator", icon: Mail },
];

export const AiToolsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("resume");
  const [aiStatus, setAiStatus] = useState(null);
  const [applications, setApplications] = useState([]);
  const [history, setHistory] = useState([]);

  // Resume Analyzer state
  const [resumeText, setResumeText] = useState(user?.resumeText || "");
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeResult, setResumeResult] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);

  // Interview Generator state
  const [interviewRole, setInterviewRole] = useState("");
  const [interviewCompany, setInterviewCompany] = useState("");
  const [interviewJd, setInterviewJd] = useState("");
  const [difficulty, setDifficulty] = useState("Mixed");
  const [questionCount, setQuestionCount] = useState(6);
  const [interviewResult, setInterviewResult] = useState(null);
  const [interviewLoading, setInterviewLoading] = useState(false);

  // Email Generator state
  const [emailType, setEmailType] = useState("Application Email");
  const [emailRole, setEmailRole] = useState("");
  const [emailCompany, setEmailCompany] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [tone, setTone] = useState("Professional & Enthusiastic");
  const [studentBackground, setStudentBackground] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [emailResult, setEmailResult] = useState(null);
  const [emailLoading, setEmailLoading] = useState(false);

  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadInitial = async () => {
    try {
      const requests = [api.get("/ai/status"), api.get("/ai/history")];
      if (user?.role === "student") {
        requests.push(api.get("/applications"));
      }
      const [statusRes, historyRes, appsRes] = await Promise.all(requests);
      setAiStatus(statusRes.data);
      setHistory(historyRes.data.history || []);
      if (appsRes) {
        setApplications(appsRes.data.applications || []);
      }
    } catch {
      // Non-blocking status check
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  const handleSelectApplicationForResume = (appId) => {
    const found = applications.find((a) => a._id === appId);
    if (!found) return;
    setTargetRole(`${found.role} at ${found.company}`);
    if (found.jobDescription) setJobDescription(found.jobDescription);
  };

  const handleSelectApplicationForInterview = (appId) => {
    const found = applications.find((a) => a._id === appId);
    if (!found) return;
    setInterviewRole(found.role);
    setInterviewCompany(found.company);
    if (found.jobDescription) setInterviewJd(found.jobDescription);
  };

  const handleSelectApplicationForEmail = (appId) => {
    const found = applications.find((a) => a._id === appId);
    if (!found) return;
    setEmailRole(found.role);
    setEmailCompany(found.company);
  };

  const handleAnalyzeResume = async (e) => {
    e.preventDefault();
    setError("");
    setResumeLoading(true);
    try {
      const { data } = await api.post("/ai/resume-analyzer", {
        resumeText,
        jobDescription,
        targetRole,
      });
      setResumeResult(data.analysis);
      loadInitial();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResumeLoading(false);
    }
  };

  const handleGenerateInterview = async (e) => {
    e.preventDefault();
    setError("");
    setInterviewLoading(true);
    try {
      const { data } = await api.post("/ai/interview-generator", {
        role: interviewRole,
        company: interviewCompany,
        jobDescription: interviewJd,
        difficulty,
        questionCount,
      });
      setInterviewResult(data.interviewPrep);
      loadInitial();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setInterviewLoading(false);
    }
  };

  const handleGenerateEmail = async (e) => {
    e.preventDefault();
    setError("");
    setEmailLoading(true);
    try {
      const { data } = await api.post("/ai/email-generator", {
        emailType,
        role: emailRole,
        company: emailCompany,
        recipientName,
        tone,
        studentBackground,
        additionalContext,
      });
      setEmailResult(data.email);
      loadInitial();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setEmailLoading(false);
    }
  };

  const copyEmail = async () => {
    if (!emailResult) return;
    await navigator.clipboard.writeText(`Subject: ${emailResult.subject}\n\n${emailResult.body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadHistoryItem = (item) => {
    setError("");
    if (item.toolType === "resume_analyzer") {
      setActiveTab("resume");
      setResumeResult(item.result);
    } else if (item.toolType === "interview_generator") {
      setActiveTab("interview");
      setInterviewResult(item.result);
    } else if (item.toolType === "email_generator") {
      setActiveTab("email");
      setEmailResult(item.result);
    }
  };

  return (
    <AppLayout
      title="AI Career Studio"
      subtitle="Powered by LangChain.js & Google Gemini API for real-time internship preparation"
    >
      <div className="space-y-6">
        {aiStatus && !aiStatus.configured && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Gemini API Key Not Configured</p>
              <p className="text-amber-800 mt-0.5">
                {aiStatus.message} Core internship tracking, uploads, weekly logs, and coordinator
                verification remain fully operational.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-xl border border-slate-200 w-fit">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setError("");
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {activeTab === "resume" && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Resume vs Job Description Analyzer
                    </h2>
                    <p className="text-xs text-slate-500">
                      Identify matching skills, skill gaps, and ATS improvements via LangChain +
                      Gemini
                    </p>
                  </div>

                  {applications.length > 0 && (
                    <select
                      onChange={(e) => handleSelectApplicationForResume(e.target.value)}
                      defaultValue=""
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="" disabled>
                        Auto-fill from saved application...
                      </option>
                      {applications.map((app) => (
                        <option key={app._id} value={app._id}>
                          {app.company} — {app.role}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <form onSubmit={handleAnalyzeResume} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Target Role (Optional)
                    </label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g., Backend Engineering Intern at FinEdge"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Your Resume Text *
                    </label>
                    <textarea
                      rows={6}
                      required
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume text (education, skills, projects, experience)..."
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Target Job Description *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the internship job description..."
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={resumeLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    {resumeLoading ? "Analyzing with Gemini..." : "Analyze Resume Fit"}
                  </button>
                </form>

                {resumeResult && (
                  <div className="pt-5 border-t border-slate-200 space-y-5">
                    <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-slate-900 text-white">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400">
                          Overall Match Score
                        </p>
                        <p className="text-sm text-slate-200 mt-1">{resumeResult.summary}</p>
                      </div>
                      <div className="text-3xl font-bold text-blue-400 shrink-0">
                        {resumeResult.matchScore}%
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                        <h3 className="text-sm font-semibold text-emerald-900 flex items-center gap-1.5 mb-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Matching Skills
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {resumeResult.matchingSkills?.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-md bg-white border border-emerald-200 text-xs font-medium text-emerald-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200">
                        <h3 className="text-sm font-semibold text-rose-900 flex items-center gap-1.5 mb-2.5">
                          <XCircle className="w-4 h-4 text-rose-600" />
                          Missing / Weak Skills
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {resumeResult.missingSkills?.map((skill, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-md bg-white border border-rose-200 text-xs font-medium text-rose-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <h3 className="text-sm font-semibold text-slate-900 mb-2">
                        Improvement Suggestions
                      </h3>
                      <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                        {resumeResult.improvementSuggestions?.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>

                    {resumeResult.atsKeywordsToAdd?.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                          Recommended ATS Keywords
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {resumeResult.atsKeywordsToAdd.map((kw, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "interview" && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      AI Interview Questions & Sample Answers
                    </h2>
                    <p className="text-xs text-slate-500">
                      Generate technical and behavioral interview prep for any internship role
                    </p>
                  </div>

                  {applications.length > 0 && (
                    <select
                      onChange={(e) => handleSelectApplicationForInterview(e.target.value)}
                      defaultValue=""
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="" disabled>
                        Auto-fill from saved application...
                      </option>
                      {applications.map((app) => (
                        <option key={app._id} value={app._id}>
                          {app.company} — {app.role}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <form onSubmit={handleGenerateInterview} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Internship Role *
                      </label>
                      <input
                        type="text"
                        required
                        value={interviewRole}
                        onChange={(e) => setInterviewRole(e.target.value)}
                        placeholder="e.g., Full Stack Developer Intern"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Company (Optional)
                      </label>
                      <input
                        type="text"
                        value={interviewCompany}
                        onChange={(e) => setInterviewCompany(e.target.value)}
                        placeholder="e.g., CloudScale Labs"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Difficulty Focus
                      </label>
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="Mixed">Mixed (Recommended)</option>
                        <option value="Easy">Entry / Easy</option>
                        <option value="Medium">Intermediate / Medium</option>
                        <option value="Hard">Challenging / Hard</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Number of Questions
                      </label>
                      <select
                        value={questionCount}
                        onChange={(e) => setQuestionCount(Number(e.target.value))}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value={4}>4 Questions</option>
                        <option value={6}>6 Questions</option>
                        <option value={8}>8 Questions</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Job Description / Topics (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={interviewJd}
                      onChange={(e) => setInterviewJd(e.target.value)}
                      placeholder="Paste key tech stack or requirements..."
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={interviewLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    {interviewLoading ? "Generating Questions..." : "Generate Interview Prep"}
                  </button>
                </form>

                {interviewResult && (
                  <div className="pt-5 border-t border-slate-200 space-y-4">
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-slate-800">
                      <span className="font-semibold text-blue-900">Interviewer Focus: </span>
                      {interviewResult.roleOverview}
                    </div>

                    <div className="space-y-4">
                      {interviewResult.questions?.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-blue-700">
                              Q{idx + 1} • {item.category}
                            </span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                              {item.difficulty}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900">{item.question}</p>
                          <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-sm text-slate-700">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                              Suggested Answer
                            </p>
                            {item.suggestedAnswer}
                          </div>
                          {item.keyPointsToHighlight?.length > 0 && (
                            <ul className="list-disc pl-5 text-xs text-slate-600 space-y-0.5">
                              {item.keyPointsToHighlight.map((pt, pIdx) => (
                                <li key={pIdx}>{pt}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "email" && (
              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      AI Professional Email Generator
                    </h2>
                    <p className="text-xs text-slate-500">
                      Draft internship application, follow-up, and thank-you emails
                    </p>
                  </div>

                  {applications.length > 0 && (
                    <select
                      onChange={(e) => handleSelectApplicationForEmail(e.target.value)}
                      defaultValue=""
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    >
                      <option value="" disabled>
                        Auto-fill from saved application...
                      </option>
                      {applications.map((app) => (
                        <option key={app._id} value={app._id}>
                          {app.company} — {app.role}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <form onSubmit={handleGenerateEmail} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Email Purpose
                      </label>
                      <select
                        value={emailType}
                        onChange={(e) => setEmailType(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="Application Email">Internship Application / Cold Outreach</option>
                        <option value="Application Follow-up">Application Follow-up</option>
                        <option value="Post-Interview Thank You">Post-Interview Thank You</option>
                        <option value="Offer Acceptance">Offer Acceptance Email</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">Tone</label>
                      <select
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="Professional & Enthusiastic">Professional & Enthusiastic</option>
                        <option value="Formal & Concise">Formal & Concise</option>
                        <option value="Warm & Conversational">Warm & Conversational</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Target Role *
                      </label>
                      <input
                        type="text"
                        required
                        value={emailRole}
                        onChange={(e) => setEmailRole(e.target.value)}
                        placeholder="e.g., Applied AI Intern"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Company Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={emailCompany}
                        onChange={(e) => setEmailCompany(e.target.value)}
                        placeholder="e.g., NovaAI Solutions"
                        className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Recipient Name / Title (Optional)
                    </label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g., Priya Nair, Engineering Manager"
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Your Highlights / Projects (Optional — auto-uses your profile skills if blank)
                    </label>
                    <textarea
                      rows={2}
                      value={studentBackground}
                      onChange={(e) => setStudentBackground(e.target.value)}
                      placeholder="Mention relevant coursework, projects, or portfolio links..."
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Additional Context (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={additionalContext}
                      onChange={(e) => setAdditionalContext(e.target.value)}
                      placeholder="e.g., Applied 10 days ago on career portal, or interviewed on Tuesday..."
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={emailLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    {emailLoading ? "Drafting Email..." : "Generate Email"}
                  </button>
                </form>

                {emailResult && (
                  <div className="pt-5 border-t border-slate-200 space-y-4">
                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
                        <div className="text-sm">
                          <span className="text-slate-500 font-medium">Subject: </span>
                          <span className="font-semibold text-slate-900">{emailResult.subject}</span>
                        </div>
                        <button
                          type="button"
                          onClick={copyEmail}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 shrink-0"
                        >
                          {copied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Email
                            </>
                          )}
                        </button>
                      </div>
                      <div className="p-4 text-sm text-slate-700 whitespace-pre-line bg-white leading-relaxed">
                        {emailResult.body}
                      </div>
                    </div>

                    {emailResult.sendingTips?.length > 0 && (
                      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-800 mb-1.5">
                          Sending Tips
                        </p>
                        <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                          {emailResult.sendingTips.map((tip, idx) => (
                            <li key={idx}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs h-fit">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
              <History className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">Recent AI Generations</h3>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Your generated resume analyses, interview Q&A, and emails will appear here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 mt-2">
                {history.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => loadHistoryItem(item)}
                    className="w-full text-left py-3 hover:bg-slate-50 px-2 rounded-lg transition-colors"
                  >
                    <p className="text-xs font-semibold text-blue-700 uppercase">
                      {item.toolType.replace("_", " ")}
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

const DB_KEY = "interntrack_db_v1";
const TOKEN_KEY = "interntrack_token";
const USER_ROLES = ["student", "faculty", "tpo", "admin", "coordinator"];
const STAFF_ROLES = ["faculty", "tpo", "admin", "coordinator"];
const APPLICATION_STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Offered",
  "Ongoing",
  "Completed",
  "Rejected",
];
const VERIFICATION_STATUSES = ["Pending", "Verified", "Needs Revision"];
const STAFF_ACCESS_CODE = "INTERNTRACK-COORD-2026";

const makeId = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const daysAgoIso = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
const daysAheadIso = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000).toISOString();

const createSeedData = () => {
  const adminId = "usr_admin_1";
  const tpoId = "usr_tpo_1";
  const facultyId = "usr_faculty_1";
  const student1Id = "usr_student_1";
  const student2Id = "usr_student_2";

  const app1Id = "app_1";
  const app2Id = "app_2";
  const app3Id = "app_3";
  const app4Id = "app_4";
  const app5Id = "app_5";

  return {
    users: [
      {
        _id: adminId,
        name: "System Admin",
        email: "admin@interntrack.edu",
        password: "Password123!",
        role: "admin",
        rollNumber: "",
        department: "Administration",
        batch: "",
        phone: "+91 98100 11223",
        skills: ["System Administration", "RBAC", "Placement Operations"],
        bio: "System Administrator with full institutional access.",
        resumeText: "",
        createdAt: daysAgoIso(120),
      },
      {
        _id: tpoId,
        name: "Training & Placement Officer",
        email: "tpo@interntrack.edu",
        password: "Password123!",
        role: "tpo",
        rollNumber: "",
        department: "Placement Cell",
        batch: "",
        phone: "+91 98100 44556",
        skills: ["Corporate Relations", "Campus Drives"],
        bio: "Manages partner companies, internship drives, and student offers.",
        resumeText: "",
        createdAt: daysAgoIso(115),
      },
      {
        _id: facultyId,
        name: "Prof. Ananya Joshi",
        email: "faculty@interntrack.edu",
        password: "Password123!",
        role: "faculty",
        rollNumber: "",
        department: "Computer Science",
        batch: "",
        phone: "+91 98765 43210",
        skills: ["Software Engineering", "DBMS", "Mentoring"],
        bio: "Faculty Internship Mentor overseeing student training and weekly logs.",
        resumeText: "",
        createdAt: daysAgoIso(110),
      },
      {
        _id: student1Id,
        name: "Aarav Sharma",
        email: "aarav.sharma@interntrack.edu",
        password: "Password123!",
        role: "student",
        rollNumber: "CS2023041",
        department: "Computer Science",
        batch: "2023-2027",
        graduationYear: 2027,
        phone: "+91 91234 56780",
        skills: ["React", "Node.js", "Tailwind CSS", "JavaScript", "Git"],
        bio: "Pre-final year CS undergraduate focused on full-stack web engineering.",
        resumeText:
          "Aarav Sharma - B.Tech Computer Science (2027). Skills: JavaScript, React.js, Tailwind CSS, Node.js, Git. Projects: Campus Event Portal, Expense Analytics Dashboard.",
        createdAt: daysAgoIso(95),
      },
      {
        _id: student2Id,
        name: "Priya Verma",
        email: "priya.verma@interntrack.edu",
        password: "Password123!",
        role: "student",
        rollNumber: "IT2023018",
        department: "Information Technology",
        batch: "2023-2027",
        graduationYear: 2027,
        phone: "+91 99887 76655",
        skills: ["TypeScript", "React", "UI/UX", "CSS", "Figma"],
        bio: "IT undergraduate passionate about frontend architecture and design systems.",
        resumeText: "",
        createdAt: daysAgoIso(90),
      },
    ],
    departments: [
      { _id: "dept_1", name: "Computer Science", code: "CSE", hodName: "Dr. R. K. Gupta" },
      { _id: "dept_2", name: "Information Technology", code: "IT", hodName: "Dr. S. Verma" },
      { _id: "dept_3", name: "Electronics & Communication", code: "ECE", hodName: "Dr. A. Mishra" },
    ],
    batches: [
      {
        _id: "batch_1",
        name: "2023-2027",
        graduationYear: 2027,
        department: "All Departments",
        isActive: true,
      },
      {
        _id: "batch_2",
        name: "2024-2028",
        graduationYear: 2028,
        department: "All Departments",
        isActive: true,
      },
    ],
    drives: [
      {
        _id: "drv_1",
        company: "FinEdge Systems",
        role: "Frontend Engineering Intern",
        location: "Bengaluru",
        workMode: "Hybrid",
        stipend: "₹28,000 / month",
        eligibleDepartments: ["Computer Science", "Information Technology"],
        eligibleBatchYear: 2027,
        deadline: daysAheadIso(20),
        applyUrl: "https://example.com/careers/finedge",
        description:
          "Build responsive React + Tailwind CSS SaaS dashboards, reusable form components, and interactive data visualizations.",
        status: "Open",
        postedBy: tpoId,
        createdAt: daysAgoIso(5),
      },
      {
        _id: "drv_2",
        company: "CloudScale Labs",
        role: "Full Stack Web Intern",
        location: "Remote",
        workMode: "Remote",
        stipend: "₹32,000 / month",
        eligibleDepartments: ["All"],
        eligibleBatchYear: 2027,
        deadline: daysAheadIso(30),
        applyUrl: "https://example.com/careers/cloudscale",
        description:
          "Collaborate with product engineers on dashboard workflows, component libraries, and automated UI testing.",
        status: "Open",
        postedBy: tpoId,
        createdAt: daysAgoIso(2),
      },
    ],
    applications: [
      {
        _id: app1Id,
        student: student1Id,
        company: "CloudScale Labs",
        role: "Full Stack Developer Intern",
        location: "Bengaluru",
        workMode: "Hybrid",
        stipend: "₹25,000 / month",
        status: "Ongoing",
        appliedDate: daysAgoIso(45),
        startDate: daysAgoIso(21),
        endDate: "",
        jobUrl: "",
        jobDescription:
          "Build modern React + Tailwind CSS interfaces, REST integrations, and analytics visualizations.",
        notes: "Cleared technical round and HR interview. Started internship this month.",
        offerLetter: null,
        completionCertificate: null,
        verificationStatus: "Verified",
        coordinatorRemarks: "Offer details verified against placement records.",
        verifiedBy: facultyId,
        verifiedAt: daysAgoIso(22),
        createdAt: daysAgoIso(45),
        updatedAt: daysAgoIso(5),
      },
      {
        _id: app2Id,
        student: student1Id,
        company: "FinEdge Systems",
        role: "Software Engineering Intern",
        location: "Remote",
        workMode: "Remote",
        stipend: "₹30,000 / month",
        status: "Interview",
        appliedDate: daysAgoIso(18),
        startDate: "",
        endDate: "",
        jobUrl: "",
        jobDescription:
          "Develop scalable web applications using React, JavaScript, and modern UI patterns.",
        notes: "Technical interview scheduled for Friday at 4 PM.",
        offerLetter: null,
        completionCertificate: null,
        verificationStatus: "Pending",
        coordinatorRemarks: "",
        verifiedBy: null,
        verifiedAt: null,
        createdAt: daysAgoIso(18),
        updatedAt: daysAgoIso(4),
      },
      {
        _id: app3Id,
        student: student1Id,
        company: "NovaTech Solutions",
        role: "UI Engineering Intern",
        location: "Noida",
        workMode: "Onsite",
        stipend: "₹22,000 / month",
        status: "Assessment",
        appliedDate: daysAgoIso(10),
        startDate: "",
        endDate: "",
        jobUrl: "",
        jobDescription: "Build accessible web dashboards with React, Tailwind CSS, and Recharts.",
        notes: "Completed online coding assessment; awaiting shortlist.",
        offerLetter: null,
        completionCertificate: null,
        verificationStatus: "Pending",
        coordinatorRemarks: "",
        verifiedBy: null,
        verifiedAt: null,
        createdAt: daysAgoIso(10),
        updatedAt: daysAgoIso(3),
      },
      {
        _id: app4Id,
        student: student1Id,
        company: "PixelCraft Studio",
        role: "Frontend React Intern",
        location: "Pune",
        workMode: "Remote",
        stipend: "₹18,000 / month",
        status: "Completed",
        appliedDate: daysAgoIso(120),
        startDate: daysAgoIso(105),
        endDate: daysAgoIso(50),
        jobUrl: "",
        jobDescription: "Build responsive SaaS dashboard components with React and Tailwind CSS.",
        notes: "Successfully delivered analytics module and received completion review.",
        offerLetter: null,
        completionCertificate: null,
        verificationStatus: "Verified",
        coordinatorRemarks: "Completed 8-week summer internship.",
        verifiedBy: facultyId,
        verifiedAt: daysAgoIso(48),
        createdAt: daysAgoIso(120),
        updatedAt: daysAgoIso(48),
      },
      {
        _id: app5Id,
        student: student2Id,
        company: "DataPulse Tech",
        role: "Frontend Engineering Intern",
        location: "Remote",
        workMode: "Remote",
        stipend: "₹22,000 / month",
        status: "Offered",
        appliedDate: daysAgoIso(25),
        startDate: "",
        endDate: "",
        jobUrl: "",
        jobDescription: "Create interactive charts, TypeScript UI components, and accessible forms.",
        notes: "Received offer letter; waiting for onboarding date.",
        offerLetter: null,
        completionCertificate: null,
        verificationStatus: "Pending",
        coordinatorRemarks: "",
        verifiedBy: null,
        verifiedAt: null,
        createdAt: daysAgoIso(25),
        updatedAt: daysAgoIso(2),
      },
    ],
    weeklyLogs: [
      {
        _id: "log_1",
        student: student1Id,
        application: app1Id,
        weekNumber: 1,
        weekStartDate: daysAgoIso(21),
        weekEndDate: daysAgoIso(15),
        hoursWorked: 38,
        summary: "Completed engineering onboarding, repository setup, and UI bug fixes.",
        tasksCompleted:
          "Set up local development environment, built reusable modal components, and added form validation to user settings.",
        learnings: "Learned team Git branching workflow and responsive Tailwind grid layout.",
        challenges: "Integrating nested filters cleanly across dashboard views.",
        mentorFeedback: "Great start in Week 1. Clean PR structure.",
        reviewStatus: "Reviewed",
        createdAt: daysAgoIso(15),
      },
      {
        _id: "log_2",
        student: student1Id,
        application: app1Id,
        weekNumber: 2,
        weekStartDate: daysAgoIso(14),
        weekEndDate: daysAgoIso(8),
        hoursWorked: 40,
        summary: "Implemented analytics summary widgets and responsive dashboard charts.",
        tasksCompleted:
          "Integrated Recharts bar and area charts with interactive search and status filter controls.",
        learnings: "Responsive data visualization patterns and component composition.",
        challenges: "Handling empty states cleanly when filters return zero records.",
        mentorFeedback: "",
        reviewStatus: "Submitted",
        createdAt: daysAgoIso(8),
      },
    ],
  };
};

const loadDb = () => {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Re-seed if corrupted
  }
  const seeded = createSeedData();
  localStorage.setItem(DB_KEY, JSON.stringify(seeded));
  return seeded;
};

const saveDb = (db) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

const safeUser = (user) => {
  if (!user) return null;
  const { password, resetPasswordToken, resetPasswordExpires, ...rest } = user;
  return rest;
};

const makeHttpError = (status, message) => {
  const err = new Error(message);
  err.response = { status, data: { message } };
  return err;
};

const getCurrentUser = (db) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) throw makeHttpError(401, "Authentication required.");
  const user = db.users.find((u) => u._id === token);
  if (!user) throw makeHttpError(401, "Session expired. Please sign in again.");
  return user;
};

const requireStaff = (user) => {
  if (!STAFF_ROLES.includes(user.role)) {
    throw makeHttpError(403, "Access denied. Staff permissions required.");
  }
};

const fileToDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });

const parseUrl = (url) => {
  const [pathname, queryStr = ""] = url.split("?");
  const params = Object.fromEntries(new URLSearchParams(queryStr).entries());
  return { pathname, params };
};

const handleRequest = async (method, url, body = null, config = {}) => {
  const db = loadDb();
  const { pathname, params: urlParams } = parseUrl(url);
  const params = { ...urlParams, ...(config?.params || {}) };

  // --- AUTH ---
  if (method === "POST" && pathname === "/auth/login") {
    const email = String(body?.email || "").toLowerCase().trim();
    const password = String(body?.password || "");
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) throw makeHttpError(401, "Invalid email or password.");
    return { data: { message: "Signed in successfully.", token: user._id, user: safeUser(user) } };
  }

  if (method === "POST" && pathname === "/auth/register") {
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
    } = body || {};

    if (!name || !email || !password) throw makeHttpError(400, "Name, email, and password are required.");
    if (password.length < 6) throw makeHttpError(400, "Password must be at least 6 characters long.");

    const normalizedEmail = email.toLowerCase().trim();
    if (db.users.some((u) => u.email === normalizedEmail)) {
      throw makeHttpError(409, "An account with this email already exists.");
    }

    const normalizedRole = USER_ROLES.includes(role) ? role : "student";
    if (STAFF_ROLES.includes(normalizedRole) && coordinatorAccessCode !== STAFF_ACCESS_CODE) {
      throw makeHttpError(
        403,
        "Invalid staff access code. Use INTERNTRACK-COORD-2026 or contact your Admin."
      );
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === "string"
        ? skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

    const newUser = {
      _id: makeId("usr"),
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: normalizedRole,
      rollNumber,
      department,
      batch,
      graduationYear: graduationYear ? Number(graduationYear) : undefined,
      phone,
      skills: normalizedSkills,
      bio: "",
      resumeText: "",
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);
    return { data: { message: "Account created successfully.", token: newUser._id, user: safeUser(newUser) } };
  }

  if (method === "POST" && pathname === "/auth/forgot-password") {
    const email = String(body?.email || "").toLowerCase().trim();
    const user = db.users.find((u) => u.email === email);
    if (!user) {
      return {
        data: {
          message: "If an account exists for that email, contact your Admin for a reset token.",
        },
      };
    }
    const token = makeId("rst");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    saveDb(db);
    return {
      data: {
        message: "One-time reset token generated and prefilled below.",
        devResetToken: token,
      },
    };
  }

  if (method === "POST" && pathname === "/auth/reset-password") {
    const { token, newPassword } = body || {};
    if (!token || !newPassword || newPassword.length < 6) {
      throw makeHttpError(400, "Valid reset token and password (min 6 chars) are required.");
    }
    const user = db.users.find(
      (u) => u.resetPasswordToken === token && (u.resetPasswordExpires || 0) > Date.now()
    );
    if (!user) throw makeHttpError(400, "Reset token is invalid or has expired.");
    user.password = newPassword;
    delete user.resetPasswordToken;
    delete user.resetPasswordExpires;
    saveDb(db);
    return { data: { message: "Password has been reset. You can now sign in." } };
  }

  // Authenticated routes below
  const currentUser = getCurrentUser(db);

  if (method === "GET" && pathname === "/auth/me") {
    return { data: { user: safeUser(currentUser) } };
  }

  if (method === "PUT" && pathname === "/auth/profile") {
    const allowed = ["name", "rollNumber", "department", "batch", "graduationYear", "phone", "bio", "resumeText"];
    for (const key of allowed) {
      if (body?.[key] !== undefined) {
        currentUser[key] =
          key === "graduationYear" && body[key] !== "" ? Number(body[key]) : body[key];
      }
    }
    if (body?.skills !== undefined) {
      currentUser.skills = Array.isArray(body.skills)
        ? body.skills
        : typeof body.skills === "string"
          ? body.skills.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
    }
    saveDb(db);
    return { data: { message: "Profile updated successfully.", user: safeUser(currentUser) } };
  }

  if (method === "PUT" && pathname === "/auth/change-password") {
    const { currentPassword, newPassword } = body || {};
    if (currentUser.password !== currentPassword) {
      throw makeHttpError(401, "Current password is incorrect.");
    }
    if (!newPassword || newPassword.length < 6) {
      throw makeHttpError(400, "New password must be at least 6 characters.");
    }
    currentUser.password = newPassword;
    saveDb(db);
    return { data: { message: "Password updated successfully." } };
  }

  // --- STUDENT APPLICATIONS ---
  if (method === "GET" && pathname === "/applications/stats") {
    const apps = db.applications
      .filter((a) => a.student === currentUser._id)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const logs = db.weeklyLogs
      .filter((l) => l.student === currentUser._id)
      .sort((a, b) => new Date(b.weekStartDate) - new Date(a.weekStartDate));

    const statusCounts = APPLICATION_STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
    let verifiedCount = 0;
    for (const app of apps) {
      if (statusCounts[app.status] !== undefined) statusCounts[app.status] += 1;
      if (app.verificationStatus === "Verified") verifiedCount += 1;
    }

    const monthlyMap = new Map();
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthlyMap.set(key, { month: d.toLocaleString("en-US", { month: "short" }), applications: 0 });
    }
    for (const app of apps) {
      const d = new Date(app.appliedDate || app.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyMap.has(key)) monthlyMap.get(key).applications += 1;
    }

    return {
      data: {
        stats: {
          totalApplications: apps.length,
          activePipeline: statusCounts.Applied + statusCounts.Assessment + statusCounts.Interview,
          offersAndOngoing: statusCounts.Offered + statusCounts.Ongoing + statusCounts.Completed,
          verifiedCount,
          totalLogs: logs.length,
          totalHoursLogged: logs.reduce((s, l) => s + (l.hoursWorked || 0), 0),
        },
        statusChartData: APPLICATION_STATUSES.map((name) => ({ name, count: statusCounts[name] })),
        monthlyTrend: Array.from(monthlyMap.values()),
        recentApplications: apps.slice(0, 5),
        recentLogs: logs.slice(0, 4),
      },
    };
  }

  if (method === "GET" && pathname === "/applications") {
    let apps = db.applications.filter((a) => a.student === currentUser._id);
    if (params.status && params.status !== "All") apps = apps.filter((a) => a.status === params.status);
    if (params.verificationStatus && params.verificationStatus !== "All") {
      apps = apps.filter((a) => a.verificationStatus === params.verificationStatus);
    }
    if (params.workMode && params.workMode !== "All") {
      apps = apps.filter((a) => a.workMode === params.workMode);
    }
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      apps = apps.filter(
        (a) =>
          a.company.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          (a.location || "").toLowerCase().includes(q)
      );
    }
    apps.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return { data: { applications: apps } };
  }

  if (method === "POST" && pathname === "/applications") {
    const newApp = {
      _id: makeId("app"),
      student: currentUser._id,
      company: body.company,
      role: body.role,
      location: body.location || "Remote",
      workMode: body.workMode || "Hybrid",
      stipend: body.stipend || "",
      status: body.status || "Applied",
      appliedDate: body.appliedDate || new Date().toISOString(),
      startDate: body.startDate || "",
      endDate: body.endDate || "",
      jobUrl: body.jobUrl || "",
      jobDescription: body.jobDescription || "",
      notes: body.notes || "",
      offerLetter: null,
      completionCertificate: null,
      verificationStatus: "Pending",
      coordinatorRemarks: "",
      verifiedBy: null,
      verifiedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.applications.push(newApp);
    saveDb(db);
    return { data: { message: "Internship application added.", application: newApp } };
  }

  const appDocMatch = pathname.match(/^\/applications\/([^/]+)\/documents\/([^/]+)$/);
  if (appDocMatch) {
    const [, appId, docType] = appDocMatch;
    const app = db.applications.find((a) => a._id === appId);
    if (!app) throw makeHttpError(404, "Application not found.");

    if (method === "POST") {
      const file = body instanceof FormData ? body.get("document") : null;
      if (!file) throw makeHttpError(400, "Please select a file.");
      if (file.size > 2 * 1024 * 1024) {
        throw makeHttpError(400, "In browser demo mode, files must be under 2 MB.");
      }
      const dataUrl = await fileToDataUrl(file);
      app[docType] = {
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl,
        uploadedAt: new Date().toISOString(),
      };
      app.updatedAt = new Date().toISOString();
      saveDb(db);
      return {
        data: {
          message: `${docType === "offerLetter" ? "Offer letter" : "Completion certificate"} uploaded.`,
          application: app,
        },
      };
    }
  }

  const appIdMatch = pathname.match(/^\/applications\/([^/]+)$/);
  if (appIdMatch) {
    const appId = appIdMatch[1];
    const idx = db.applications.findIndex((a) => a._id === appId);
    if (idx === -1) throw makeHttpError(404, "Application not found.");

    if (method === "PUT") {
      const updated = {
        ...db.applications[idx],
        ...body,
        updatedAt: new Date().toISOString(),
      };
      if (updated.verificationStatus === "Needs Revision") {
        updated.verificationStatus = "Pending";
      }
      db.applications[idx] = updated;
      saveDb(db);
      return { data: { message: "Application updated.", application: updated } };
    }

    if (method === "DELETE") {
      db.applications.splice(idx, 1);
      db.weeklyLogs = db.weeklyLogs.filter((l) => l.application !== appId);
      saveDb(db);
      return { data: { message: "Application deleted." } };
    }
  }

  // --- WEEKLY LOGS ---
  if (method === "GET" && pathname === "/logs") {
    let logs = db.weeklyLogs.filter((l) => l.student === currentUser._id);
    if (params.applicationId && params.applicationId !== "All") {
      logs = logs.filter((l) => l.application === params.applicationId);
    }
    const enriched = logs
      .map((l) => {
        const app = db.applications.find((a) => a._id === l.application);
        return {
          ...l,
          application: app ? { _id: app._id, company: app.company, role: app.role, status: app.status } : null,
        };
      })
      .sort((a, b) => b.weekNumber - a.weekNumber);
    return { data: { logs: enriched } };
  }

  if (method === "POST" && pathname === "/logs") {
    if (new Date(body.weekEndDate) < new Date(body.weekStartDate)) {
      throw makeHttpError(400, "Week end date cannot be earlier than week start date.");
    }
    const duplicate = db.weeklyLogs.some(
      (l) => l.application === body.applicationId && Number(l.weekNumber) === Number(body.weekNumber)
    );
    if (duplicate) throw makeHttpError(409, "A weekly log for this internship and week already exists.");

    const newLog = {
      _id: makeId("log"),
      student: currentUser._id,
      application: body.applicationId,
      weekNumber: Number(body.weekNumber),
      weekStartDate: body.weekStartDate,
      weekEndDate: body.weekEndDate,
      hoursWorked: Number(body.hoursWorked),
      summary: body.summary,
      tasksCompleted: body.tasksCompleted,
      learnings: body.learnings || "",
      challenges: body.challenges || "",
      mentorFeedback: "",
      reviewStatus: "Submitted",
      createdAt: new Date().toISOString(),
    };
    db.weeklyLogs.push(newLog);
    saveDb(db);
    return { data: { message: "Weekly log submitted.", log: newLog } };
  }

  const logIdMatch = pathname.match(/^\/logs\/([^/]+)$/);
  if (logIdMatch) {
    const logId = logIdMatch[1];
    const idx = db.weeklyLogs.findIndex((l) => l._id === logId);
    if (idx === -1) throw makeHttpError(404, "Weekly log not found.");
    if (method === "PUT") {
      db.weeklyLogs[idx] = {
        ...db.weeklyLogs[idx],
        ...body,
        weekNumber: Number(body.weekNumber ?? db.weeklyLogs[idx].weekNumber),
        hoursWorked: Number(body.hoursWorked ?? db.weeklyLogs[idx].hoursWorked),
      };
      saveDb(db);
      return { data: { message: "Weekly log updated.", log: db.weeklyLogs[idx] } };
    }
    if (method === "DELETE") {
      db.weeklyLogs.splice(idx, 1);
      saveDb(db);
      return { data: { message: "Weekly log deleted." } };
    }
  }

  // --- DRIVES ---
  if (method === "GET" && pathname === "/drives") {
    let drives = [...db.drives];
    if (params.status && params.status !== "All") drives = drives.filter((d) => d.status === params.status);
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      drives = drives.filter(
        (d) =>
          d.company.toLowerCase().includes(q) ||
          d.role.toLowerCase().includes(q) ||
          (d.location || "").toLowerCase().includes(q)
      );
    }
    drives.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { data: { drives } };
  }

  if (method === "POST" && pathname === "/drives") {
    requireStaff(currentUser);
    const depts =
      typeof body.eligibleDepartments === "string"
        ? body.eligibleDepartments.split(",").map((s) => s.trim()).filter(Boolean)
        : body.eligibleDepartments || ["All"];
    const drive = {
      _id: makeId("drv"),
      company: body.company,
      role: body.role,
      location: body.location || "Remote",
      workMode: body.workMode || "Hybrid",
      stipend: body.stipend || "",
      eligibleDepartments: depts,
      eligibleBatchYear: body.eligibleBatchYear ? Number(body.eligibleBatchYear) : undefined,
      deadline: body.deadline || "",
      applyUrl: body.applyUrl || "",
      description: body.description || "",
      status: "Open",
      postedBy: currentUser._id,
      createdAt: new Date().toISOString(),
    };
    db.drives.push(drive);
    saveDb(db);
    return { data: { message: "Internship drive published.", drive } };
  }

  const driveStatusMatch = pathname.match(/^\/drives\/([^/]+)\/status$/);
  if (method === "PATCH" && driveStatusMatch) {
    requireStaff(currentUser);
    const drive = db.drives.find((d) => d._id === driveStatusMatch[1]);
    if (!drive) throw makeHttpError(404, "Drive not found.");
    drive.status = body.status;
    saveDb(db);
    return { data: { message: `Drive marked as ${drive.status}.`, drive } };
  }

  const driveApplyMatch = pathname.match(/^\/drives\/([^/]+)\/apply$/);
  if (method === "POST" && driveApplyMatch) {
    const drive = db.drives.find((d) => d._id === driveApplyMatch[1]);
    if (!drive) throw makeHttpError(404, "Drive not found.");
    const exists = db.applications.some(
      (a) => a.student === currentUser._id && a.company === drive.company && a.role === drive.role
    );
    if (exists) throw makeHttpError(409, "You already tracked an application for this drive.");

    const newApp = {
      _id: makeId("app"),
      student: currentUser._id,
      company: drive.company,
      role: drive.role,
      location: drive.location,
      workMode: drive.workMode,
      stipend: drive.stipend,
      status: "Applied",
      appliedDate: new Date().toISOString(),
      jobUrl: drive.applyUrl || "",
      jobDescription: drive.description || "",
      notes: "Applied through Campus TPO Internship Drive.",
      offerLetter: null,
      completionCertificate: null,
      verificationStatus: "Pending",
      coordinatorRemarks: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.applications.push(newApp);
    saveDb(db);
    return { data: { message: "Added to your Internship Applications as Applied.", application: newApp } };
  }

  const driveDeleteMatch = pathname.match(/^\/drives\/([^/]+)$/);
  if (method === "DELETE" && driveDeleteMatch) {
    requireStaff(currentUser);
    db.drives = db.drives.filter((d) => d._id !== driveDeleteMatch[1]);
    saveDb(db);
    return { data: { message: "Drive deleted." } };
  }

  // --- COORDINATOR / STAFF ---
  if (method === "GET" && pathname === "/coordinator/analytics") {
    requireStaff(currentUser);
    const students = db.users.filter((u) => u.role === "student");
    const statusCounts = APPLICATION_STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
    const verificationCounts = VERIFICATION_STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
    const deptMap = new Map();
    const placed = new Set();

    for (const s of students) {
      const d = s.department || "Unspecified";
      if (!deptMap.has(d)) deptMap.set(d, { department: d, students: 0, applications: 0 });
      deptMap.get(d).students += 1;
    }

    const enrichedApps = db.applications
      .map((a) => ({
        ...a,
        student: safeUser(db.users.find((u) => u._id === a.student)),
      }))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    for (const app of enrichedApps) {
      if (statusCounts[app.status] !== undefined) statusCounts[app.status] += 1;
      if (verificationCounts[app.verificationStatus] !== undefined) {
        verificationCounts[app.verificationStatus] += 1;
      }
      const d = app.student?.department || "Unspecified";
      if (!deptMap.has(d)) deptMap.set(d, { department: d, students: 0, applications: 0 });
      deptMap.get(d).applications += 1;
      if (["Offered", "Ongoing", "Completed"].includes(app.status) && app.student?._id) {
        placed.add(app.student._id);
      }
    }

    return {
      data: {
        overview: {
          totalStudents: students.length,
          placedStudentsCount: placed.size,
          totalApplications: enrichedApps.length,
          pendingVerifications: verificationCounts.Pending,
          verifiedApplications: verificationCounts.Verified,
          activeInternships: statusCounts.Ongoing,
          completedInternships: statusCounts.Completed,
          totalLogs: db.weeklyLogs.length,
          totalHoursLogged: db.weeklyLogs.reduce((s, l) => s + (l.hoursWorked || 0), 0),
        },
        statusChartData: APPLICATION_STATUSES.map((name) => ({ name, count: statusCounts[name] })),
        departmentBreakdown: Array.from(deptMap.values()),
        recentApplications: enrichedApps.slice(0, 6),
      },
    };
  }

  if (method === "GET" && pathname === "/coordinator/applications") {
    requireStaff(currentUser);
    let apps = db.applications.map((a) => ({
      ...a,
      student: safeUser(db.users.find((u) => u._id === a.student)),
    }));
    if (params.status && params.status !== "All") apps = apps.filter((a) => a.status === params.status);
    if (params.verificationStatus && params.verificationStatus !== "All") {
      apps = apps.filter((a) => a.verificationStatus === params.verificationStatus);
    }
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      apps = apps.filter(
        (a) =>
          a.company.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          (a.student?.name || "").toLowerCase().includes(q) ||
          (a.student?.rollNumber || "").toLowerCase().includes(q)
      );
    }
    apps.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return { data: { applications: apps } };
  }

  const verifyAppMatch = pathname.match(/^\/coordinator\/applications\/([^/]+)\/verify$/);
  if (method === "PATCH" && verifyAppMatch) {
    requireStaff(currentUser);
    const app = db.applications.find((a) => a._id === verifyAppMatch[1]);
    if (!app) throw makeHttpError(404, "Application not found.");
    app.verificationStatus = body.verificationStatus;
    app.coordinatorRemarks = body.coordinatorRemarks || "";
    app.verifiedBy = currentUser._id;
    app.verifiedAt = new Date().toISOString();
    app.updatedAt = new Date().toISOString();
    saveDb(db);
    return {
      data: {
        message: `Application marked as ${app.verificationStatus}.`,
        application: {
          ...app,
          student: safeUser(db.users.find((u) => u._id === app.student)),
        },
      },
    };
  }

  if (method === "GET" && (pathname === "/coordinator/students" || pathname === "/students")) {
    requireStaff(currentUser);
    let students = db.users.filter((u) => u.role === "student");
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      students = students.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          (s.rollNumber || "").toLowerCase().includes(q) ||
          (s.department || "").toLowerCase().includes(q)
      );
    }
    const enriched = students.map((s) => {
      const sApps = db.applications.filter((a) => a.student === s._id);
      const sLogs = db.weeklyLogs.filter((l) => l.student === s._id);
      return {
        ...safeUser(s),
        stats: {
          totalApplications: sApps.length,
          verifiedCount: sApps.filter((a) => a.verificationStatus === "Verified").length,
          ongoingOrCompleted: sApps.filter((a) => ["Ongoing", "Completed", "Offered"].includes(a.status)).length,
          totalLogs: sLogs.length,
          totalHours: sLogs.reduce((sum, l) => sum + (l.hoursWorked || 0), 0),
        },
      };
    });
    return { data: { students: enriched } };
  }

  const studentDetailMatch = pathname.match(/^\/coordinator\/students\/([^/]+)$/);
  if (method === "GET" && studentDetailMatch) {
    requireStaff(currentUser);
    const student = db.users.find((u) => u._id === studentDetailMatch[1] && u.role === "student");
    if (!student) throw makeHttpError(404, "Student not found.");
    const applications = db.applications.filter((a) => a.student === student._id);
    const logs = db.weeklyLogs
      .filter((l) => l.student === student._id)
      .map((l) => {
        const app = db.applications.find((a) => a._id === l.application);
        return { ...l, application: app ? { _id: app._id, company: app.company, role: app.role } : null };
      });
    return { data: { student: safeUser(student), applications, logs } };
  }

  const reviewLogMatch = pathname.match(/^\/coordinator\/logs\/([^/]+)\/review$/);
  if (method === "PATCH" && reviewLogMatch) {
    requireStaff(currentUser);
    const log = db.weeklyLogs.find((l) => l._id === reviewLogMatch[1]);
    if (!log) throw makeHttpError(404, "Weekly log not found.");
    log.reviewStatus = body.reviewStatus;
    log.mentorFeedback = body.mentorFeedback || "";
    saveDb(db);
    const app = db.applications.find((a) => a._id === log.application);
    return {
      data: {
        message: `Weekly log marked as ${log.reviewStatus}.`,
        log: { ...log, application: app ? { _id: app._id, company: app.company, role: app.role } : null },
      },
    };
  }

  // --- ADMIN & METADATA ---
  if (method === "GET" && pathname === "/admin/meta") {
    return { data: { departments: db.departments, batches: db.batches } };
  }

  if (method === "POST" && pathname === "/admin/departments") {
    requireStaff(currentUser);
    const dept = { _id: makeId("dept"), ...body };
    db.departments.push(dept);
    saveDb(db);
    return { data: { message: "Department created.", department: dept } };
  }

  const deptDeleteMatch = pathname.match(/^\/admin\/departments\/([^/]+)$/);
  if (method === "DELETE" && deptDeleteMatch) {
    db.departments = db.departments.filter((d) => d._id !== deptDeleteMatch[1]);
    saveDb(db);
    return { data: { message: "Department deleted." } };
  }

  if (method === "POST" && pathname === "/admin/batches") {
    requireStaff(currentUser);
    const batch = { _id: makeId("batch"), ...body, graduationYear: Number(body.graduationYear), isActive: true };
    db.batches.push(batch);
    saveDb(db);
    return { data: { message: "Batch created.", batch } };
  }

  const batchDeleteMatch = pathname.match(/^\/admin\/batches\/([^/]+)$/);
  if (method === "DELETE" && batchDeleteMatch) {
    db.batches = db.batches.filter((b) => b._id !== batchDeleteMatch[1]);
    saveDb(db);
    return { data: { message: "Batch deleted." } };
  }

  if (method === "GET" && pathname === "/admin/users") {
    if (currentUser.role !== "admin") throw makeHttpError(403, "Admin role required.");
    let users = db.users.map(safeUser);
    if (params.role && params.role !== "All") users = users.filter((u) => u.role === params.role);
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.department || "").toLowerCase().includes(q)
      );
    }
    return { data: { users } };
  }

  const adminResetMatch = pathname.match(/^\/admin\/users\/([^/]+)\/reset-token$/);
  if (method === "POST" && adminResetMatch) {
    if (currentUser.role !== "admin") throw makeHttpError(403, "Admin role required.");
    const user = db.users.find((u) => u._id === adminResetMatch[1]);
    if (!user) throw makeHttpError(404, "User not found.");
    const token = makeId("rst");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
    saveDb(db);
    return { data: { resetToken: token } };
  }

  const adminUserMatch = pathname.match(/^\/admin\/users\/([^/]+)$/);
  if (method === "PATCH" && adminUserMatch) {
    if (currentUser.role !== "admin") throw makeHttpError(403, "Admin role required.");
    const user = db.users.find((u) => u._id === adminUserMatch[1]);
    if (!user) throw makeHttpError(404, "User not found.");
    if (body.role) user.role = body.role;
    saveDb(db);
    return { data: { message: "User updated.", user: safeUser(user) } };
  }

  throw makeHttpError(404, `Endpoint not found: ${method} ${pathname}`);
};

const api = {
  get: (url, config) => handleRequest("GET", url, null, config),
  post: (url, body, config) => handleRequest("POST", url, body, config),
  put: (url, body, config) => handleRequest("PUT", url, body, config),
  patch: (url, body, config) => handleRequest("PATCH", url, body, config),
  delete: (url, config) => handleRequest("DELETE", url, null, config),
};

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const fetchAuthenticatedFile = async (url, filename = "document") => {
  const db = loadDb();
  const match = url.match(/^\/applications\/([^/]+)\/documents\/([^/]+)$/);
  if (!match) throw new Error("Invalid document path.");
  const [, appId, docType] = match;
  const app = db.applications.find((a) => a._id === appId);
  const doc = app?.[docType];
  if (!doc?.dataUrl) throw new Error("Document has not been uploaded yet.");

  const win = window.open("", "_blank", "noopener,noreferrer");
  if (win) {
    win.document.write(
      `<iframe src="${doc.dataUrl}" style="width:100%;height:100vh;border:0;" title="${filename}"></iframe>`
    );
  } else {
    const link = document.createElement("a");
    link.href = doc.dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};

export default api;

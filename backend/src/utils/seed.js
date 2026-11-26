import { fileURLToPath } from "url";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { User } from "../models/User.js";
import { Application } from "../models/Application.js";
import { WeeklyLog } from "../models/WeeklyLog.js";

export const seedDemoData = async () => {

  const existingCoordinator = await User.findOne({ email: "coordinator@interntrack.edu" });
  const existingStudent = await User.findOne({ email: "aarav.sharma@interntrack.edu" });

  let coordinator = existingCoordinator;
  if (!coordinator) {
    coordinator = await User.create({
      name: "Dr. Meera Nair",
      email: "coordinator@interntrack.edu",
      password: "Password123!",
      role: "coordinator",
      department: "Computer Science",
      phone: "+91 98765 43210",
      bio: "Faculty Internship Coordinator & Training Placement Cell Lead.",
    });
  }

  let student1 = existingStudent;
  if (!student1) {
    student1 = await User.create({
      name: "Aarav Sharma",
      email: "aarav.sharma@interntrack.edu",
      password: "Password123!",
      role: "student",
      rollNumber: "CS2023041",
      department: "Computer Science",
      graduationYear: 2027,
      phone: "+91 91234 56780",
      skills: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS", "Python"],
      bio: "Pre-final year CS undergraduate focused on full-stack web engineering and applied AI.",
      resumeText:
        "Aarav Sharma - B.Tech Computer Science (2027). Skills: JavaScript, React.js, Node.js, Express.js, MongoDB, Tailwind CSS, Git, REST APIs, Python. Projects: Campus Event Portal (MERN stack with JWT authentication), Expense Analytics Dashboard (React + Recharts). Coursework: Data Structures, DBMS, Operating Systems, Software Engineering.",
    });
  }

  let student2 = await User.findOne({ email: "priya.verma@interntrack.edu" });
  if (!student2) {
    student2 = await User.create({
      name: "Priya Verma",
      email: "priya.verma@interntrack.edu",
      password: "Password123!",
      role: "student",
      rollNumber: "IT2023018",
      department: "Information Technology",
      graduationYear: 2027,
      phone: "+91 99887 76655",
      skills: ["TypeScript", "Next.js", "PostgreSQL", "Docker", "UI/UX"],
      bio: "IT undergraduate passionate about frontend architecture and developer tooling.",
    });
  }

  const existingAppsCount = await Application.countDocuments({ student: student1._id });
  if (existingAppsCount === 0) {
    const now = new Date();
    const daysAgo = (n) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

    const createdApps = await Application.insertMany([
      {
        student: student1._id,
        company: "CloudScale Labs",
        role: "Full Stack Developer Intern",
        location: "Bengaluru",
        workMode: "Hybrid",
        stipend: "₹25,000 / month",
        status: "Ongoing",
        appliedDate: daysAgo(45),
        startDate: daysAgo(21),
        jobDescription:
          "Build modern React + Tailwind interfaces, Node.js/Express REST APIs, and MongoDB aggregations. Collaborate in agile sprints with code reviews and automated testing.",
        notes: "Cleared technical round and HR interview. Started internship this month.",
        verificationStatus: "Verified",
        coordinatorRemarks: "Offer details verified against placement records.",
        verifiedBy: coordinator._id,
        verifiedAt: daysAgo(22),
      },
      {
        student: student1._id,
        company: "FinEdge Systems",
        role: "Backend Engineering Intern",
        location: "Remote",
        workMode: "Remote",
        stipend: "₹30,000 / month",
        status: "Interview",
        appliedDate: daysAgo(18),
        jobDescription:
          "Design scalable REST microservices using Node.js, MongoDB, Redis, and Docker. Write unit and integration tests and optimize database queries.",
        notes: "Technical system design interview scheduled for Friday at 4 PM.",
        verificationStatus: "Pending",
      },
      {
        student: student1._id,
        company: "NovaAI Solutions",
        role: "Applied AI Intern",
        location: "Hyderabad",
        workMode: "Onsite",
        stipend: "₹35,000 / month",
        status: "Assessment",
        appliedDate: daysAgo(10),
        jobDescription:
          "Develop LLM workflows with LangChain, prompt engineering, RAG pipelines, Python/Node.js APIs, and evaluation harnesses.",
        notes: "Completed online coding assessment; awaiting shortlist.",
        verificationStatus: "Pending",
      },
      {
        student: student1._id,
        company: "PixelCraft Studio",
        role: "Frontend React Intern",
        location: "Pune",
        workMode: "Remote",
        stipend: "₹18,000 / month",
        status: "Completed",
        appliedDate: daysAgo(120),
        startDate: daysAgo(105),
        endDate: daysAgo(50),
        jobDescription: "Build responsive SaaS dashboard components with React, Tailwind CSS, and REST APIs.",
        notes: "Successfully delivered analytics module and received completion review.",
        verificationStatus: "Verified",
        coordinatorRemarks: "Completed 8-week summer internship.",
        verifiedBy: coordinator._id,
        verifiedAt: daysAgo(48),
      },
      {
        student: student2._id,
        company: "DataPulse Tech",
        role: "Frontend Engineering Intern",
        location: "Remote",
        workMode: "Remote",
        stipend: "₹22,000 / month",
        status: "Offered",
        appliedDate: daysAgo(25),
        jobDescription: "Create interactive charts, TypeScript UI components, and accessible forms.",
        notes: "Received offer letter; waiting for onboarding date.",
        verificationStatus: "Pending",
      },
    ]);

    const ongoingApp = createdApps[0];
    await WeeklyLog.insertMany([
      {
        student: student1._id,
        application: ongoingApp._id,
        weekNumber: 1,
        weekStartDate: daysAgo(21),
        weekEndDate: daysAgo(15),
        hoursWorked: 38,
        summary: "Completed engineering onboarding, repository setup, and authentication bug fixes.",
        tasksCompleted:
          "Set up local development environment, fixed JWT refresh edge case, and added form validation to user settings.",
        learnings: "Learned team Git branching workflow and structured API error responses.",
        challenges: "Understanding legacy Mongoose middleware hooks.",
        reviewStatus: "Reviewed",
        mentorFeedback: "Great start in Week 1. Good documentation in PRs.",
      },
      {
        student: student1._id,
        application: ongoingApp._id,
        weekNumber: 2,
        weekStartDate: daysAgo(14),
        weekEndDate: daysAgo(8),
        hoursWorked: 40,
        summary: "Implemented analytics summary endpoint and responsive dashboard widgets.",
        tasksCompleted:
          "Built aggregation pipeline for monthly metrics and integrated Recharts bar chart with filter controls.",
        learnings: "MongoDB aggregation stages and Tailwind responsive grid patterns.",
        challenges: "Handling empty states cleanly when filters return zero records.",
        reviewStatus: "Submitted",
      },
    ]);
  }

  console.log("Demo accounts ready:");
  console.log("  Student:     aarav.sharma@interntrack.edu / Password123!");
  console.log("  Coordinator: coordinator@interntrack.edu / Password123!");
};

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  connectDatabase()
    .then(() => seedDemoData())
    .then(() => disconnectDatabase())
    .catch(async (err) => {
      console.error("Seed error:", err);
      await disconnectDatabase();
      process.exit(1);
    });
}

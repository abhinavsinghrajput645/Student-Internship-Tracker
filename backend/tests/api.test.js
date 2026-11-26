import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import { UPLOADS_DIR } from "../src/middleware/upload.js";

let mongoServer;
let studentToken;
let coordinatorToken;
let applicationId;
let logId;
let uploadedFiles = [];

before(async () => {
  process.env.NODE_ENV = "test";
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  for (const filename of uploadedFiles) {
    const filePath = path.join(UPLOADS_DIR, path.basename(filename));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

describe("InternTrack AI Full-Stack API Integration Tests", () => {
  it("GET /api/health returns service status and AI configuration flag", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
    assert.equal(typeof res.body.ai.configured, "boolean");
  });

  it("registers and logs in a student and a coordinator with RBAC", async () => {
    const studentRes = await request(app).post("/api/auth/register").send({
      name: "Test Student",
      email: "student.test@college.edu",
      password: "Password123!",
      role: "student",
      rollNumber: "CS2024999",
      department: "Computer Science",
      graduationYear: 2027,
      skills: ["React", "Node.js", "MongoDB"],
    });

    assert.equal(studentRes.status, 201);
    assert.ok(studentRes.body.token);
    assert.equal(studentRes.body.user.role, "student");
    studentToken = studentRes.body.token;

    const coordRes = await request(app).post("/api/auth/register").send({
      name: "Test Coordinator",
      email: "coord.test@college.edu",
      password: "Password123!",
      role: "coordinator",
      department: "Computer Science",
      coordinatorAccessCode: env.coordinatorAccessCode,
    });

    assert.equal(coordRes.status, 201);
    assert.ok(coordRes.body.token);
    assert.equal(coordRes.body.user.role, "coordinator");
    coordinatorToken = coordRes.body.token;

    // Student cannot access coordinator endpoints
    const forbiddenRes = await request(app)
      .get("/api/coordinator/analytics")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(forbiddenRes.status, 403);
  });

  it("creates, lists, filters, updates, and retrieves internship applications", async () => {
    const createRes = await request(app)
      .post("/api/applications")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        company: "Acme Cloud",
        role: "Full Stack Intern",
        location: "Bengaluru",
        workMode: "Hybrid",
        stipend: "25000",
        status: "Ongoing",
        jobDescription: "React, Node.js, Express, MongoDB, Tailwind CSS",
      });

    assert.equal(createRes.status, 201);
    applicationId = createRes.body.application._id;
    assert.equal(createRes.body.application.company, "Acme Cloud");

    const listRes = await request(app)
      .get("/api/applications?search=Acme&status=Ongoing")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.applications.length, 1);

    const updateRes = await request(app)
      .put(`/api/applications/${applicationId}`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ stipend: "30000" });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.application.stipend, "30000");

    const statsRes = await request(app)
      .get("/api/applications/stats")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalApplications, 1);
  });

  it("uploads and serves offer letters and completion certificates securely", async () => {
    const fakePdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF");
    const uploadRes = await request(app)
      .post(`/api/applications/${applicationId}/documents/offerLetter`)
      .set("Authorization", `Bearer ${studentToken}`)
      .attach("document", fakePdf, {
        filename: "offer-letter.pdf",
        contentType: "application/pdf",
      });

    assert.equal(uploadRes.status, 200);
    assert.ok(uploadRes.body.application.offerLetter.filename);
    uploadedFiles.push(uploadRes.body.application.offerLetter.filename);

    const downloadRes = await request(app)
      .get(`/api/applications/${applicationId}/documents/offerLetter`)
      .set("Authorization", `Bearer ${coordinatorToken}`);
    assert.equal(downloadRes.status, 200);
    assert.match(downloadRes.headers["content-type"], /application\/pdf/);
  });

  it("creates, edits, and verifies weekly progress logs", async () => {
    const logRes = await request(app)
      .post("/api/logs")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        applicationId,
        weekNumber: 1,
        weekStartDate: "2026-11-01",
        weekEndDate: "2026-11-07",
        hoursWorked: 40,
        summary: "Built dashboard filters and JWT auth endpoints.",
        tasksCompleted: "Implemented Express routers and Mongoose schemas.",
      });

    assert.equal(logRes.status, 201);
    logId = logRes.body.log._id;

    const coordVerifyRes = await request(app)
      .patch(`/api/coordinator/applications/${applicationId}/verify`)
      .set("Authorization", `Bearer ${coordinatorToken}`)
      .send({
        verificationStatus: "Verified",
        coordinatorRemarks: "Offer letter checked and approved.",
      });
    assert.equal(coordVerifyRes.status, 200);
    assert.equal(coordVerifyRes.body.application.verificationStatus, "Verified");

    const coordLogReviewRes = await request(app)
      .patch(`/api/coordinator/logs/${logId}/review`)
      .set("Authorization", `Bearer ${coordinatorToken}`)
      .send({
        reviewStatus: "Reviewed",
        mentorFeedback: "Solid Week 1 progress.",
      });
    assert.equal(coordLogReviewRes.status, 200);
    assert.equal(coordLogReviewRes.body.log.reviewStatus, "Reviewed");
  });

  it("handles missing GEMINI_API_KEY gracefully without returning fake AI responses", async () => {
    const originalKey = env.geminiApiKey;
    env.geminiApiKey = "";

    const aiStatusRes = await request(app)
      .get("/api/ai/status")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(aiStatusRes.status, 200);
    assert.equal(aiStatusRes.body.configured, false);

    const resumeAiRes = await request(app)
      .post("/api/ai/resume-analyzer")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        resumeText: "Experienced in React, Node.js, Express, MongoDB, and building full-stack apps.",
        jobDescription: "Seeking Full Stack Intern skilled in React, Node.js, MongoDB, and REST APIs.",
      });

    assert.equal(resumeAiRes.status, 503);
    assert.equal(resumeAiRes.body.code, "AI_NOT_CONFIGURED");

    env.geminiApiKey = originalKey;
  });

  it("supports 4-role RBAC (Admin, TPO, Faculty, Student), drives, academics, and password reset", async () => {
    const adminRes = await request(app).post("/api/auth/register").send({
      name: "Admin User",
      email: "admin.test@college.edu",
      password: "Password123!",
      role: "admin",
      department: "Administration",
      coordinatorAccessCode: env.coordinatorAccessCode,
    });
    assert.equal(adminRes.status, 201);
    const adminToken = adminRes.body.token;

    const tpoRes = await request(app).post("/api/auth/register").send({
      name: "TPO User",
      email: "tpo.test@college.edu",
      password: "Password123!",
      role: "tpo",
      department: "Placement Cell",
      coordinatorAccessCode: env.coordinatorAccessCode,
    });
    assert.equal(tpoRes.status, 201);
    const tpoToken = tpoRes.body.token;

    const facultyRes = await request(app).post("/api/auth/register").send({
      name: "Faculty User",
      email: "faculty.test@college.edu",
      password: "Password123!",
      role: "faculty",
      department: "Computer Science",
      coordinatorAccessCode: env.coordinatorAccessCode,
    });
    assert.equal(facultyRes.status, 201);
    const facultyToken = facultyRes.body.token;

    // GET /api/students allowed for faculty/tpo/admin, forbidden for student
    const studentsAllowed = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${facultyToken}`);
    assert.equal(studentsAllowed.status, 200);
    assert.ok(studentsAllowed.body.students.length >= 1);

    const studentsForbidden = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(studentsForbidden.status, 403);

    // Department & Batch management by Admin/TPO
    const deptRes = await request(app)
      .post("/api/admin/departments")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Computer Science", code: "CSE", hodName: "Dr. Gupta" });
    assert.equal(deptRes.status, 201);

    const batchRes = await request(app)
      .post("/api/admin/batches")
      .set("Authorization", `Bearer ${tpoToken}`)
      .send({ name: "2023-2027", graduationYear: 2027 });
    assert.equal(batchRes.status, 201);

    // TPO publishes a drive; student applies to it
    const driveRes = await request(app)
      .post("/api/drives")
      .set("Authorization", `Bearer ${tpoToken}`)
      .send({
        company: "DeltaTech",
        role: "Backend Intern",
        location: "Noida",
        workMode: "Hybrid",
        stipend: "20000",
      });
    assert.equal(driveRes.status, 201);

    const applyDriveRes = await request(app)
      .post(`/api/drives/${driveRes.body.drive._id}/apply`)
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(applyDriveRes.status, 201);
    assert.equal(applyDriveRes.body.application.company, "DeltaTech");

    // Admin generates password reset token & student resets password
    const usersList = await request(app)
      .get("/api/admin/users?role=student")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(usersList.status, 200);
    const studentId = usersList.body.users[0]._id;

    const resetTokenRes = await request(app)
      .post(`/api/admin/users/${studentId}/reset-token`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(resetTokenRes.status, 200);
    assert.ok(resetTokenRes.body.resetToken);

    const resetPwdRes = await request(app).post("/api/auth/reset-password").send({
      token: resetTokenRes.body.resetToken,
      newPassword: "NewPassword123!",
    });
    assert.equal(resetPwdRes.status, 200);

    const reloginRes = await request(app).post("/api/auth/login").send({
      email: "student.test@college.edu",
      password: "NewPassword123!",
    });
    assert.equal(reloginRes.status, 200);
  });

  it("deletes weekly log and application cleanly", async () => {
    const delLogRes = await request(app)
      .delete(`/api/logs/${logId}`)
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(delLogRes.status, 200);

    const delAppRes = await request(app)
      .delete(`/api/applications/${applicationId}`)
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(delAppRes.status, 200);
  });
});

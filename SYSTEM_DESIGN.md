# ABES Engineering College (College Code - 032)
# FSD PROJECT – System Design Document
## Project Title: InternTrack AI – Smart Student Internship Management System

---

## 1. Project Overview

### 1.1 Introduction and Problem Statement
In engineering colleges and university placement cells, managing student internships is traditionally fragmented across spreadsheets, email threads, messaging groups, and static PDF folders. Students apply to dozens of off-campus and on-campus opportunities across varying timelines and frequently lose track of application stages, assessment deadlines, interview notes, and recruiter follow-ups. Simultaneously, Training & Placement Officers (TPOs), faculty mentors, and department administrators struggle to maintain a centralized, auditable view of which students have received offers, which internships are currently ongoing, whether weekly internship progress reports are being submitted on schedule, and whether official offer letters and completion certificates have been verified.

Beyond administrative tracking, undergraduate engineering students often face a steep preparation gap when applying for competitive technical internships. Many students submit generic resumes that miss critical Applicant Tracking System (ATS) keywords from job descriptions, enter technical and behavioral interviews without role-specific practice, and struggle to draft concise, professional outreach or follow-up emails to hiring managers.

**InternTrack AI – Smart Student Internship Management System** solves both problems within a single cohesive full-stack web application that unifies **Full Stack Development (MERN)** and **Applied AI (LangChain.js + Google Gemini)**. Designed as a modern Software-as-a-Service (SaaS) portal, InternTrack AI provides a centralized workspace for students, faculty mentors, placement officers, and administrators while embedding structured, real-time AI career preparation directly into the internship workflow.

### 1.2 Vision and Core Objectives
1. **Centralized Internship Lifecycle Tracking**: Enable students to record, search, filter, update, and monitor every internship application across seven structured stages: `Applied`, `Assessment`, `Interview`, `Offered`, `Ongoing`, `Completed`, and `Rejected`.
2. **Role-Based Institutional Governance**: Implement fine-grained Role-Based Access Control (RBAC) across four primary institutional roles—**Admin**, **TPO**, **Faculty**, and **Student**—secured with JSON Web Tokens (JWT) and bcrypt password hashing.
3. **Document Verification & Accountability**: Provide authenticated upload and preview workflows for official **Offer Letters** and **Completion Certificates**, paired with weekly internship progress logs and coordinator/faculty verification remarks.
4. **Campus Placement Drives & Academic Structure**: Allow TPOs and Admins to publish company internship drives, manage departments and graduation batches, and let students apply and track drives with a single click.
5. **Data-Driven Analytics**: Surface real-time funnel charts, monthly application activity trends, department participation metrics, and logged internship hours for both students and institutional staff.
6. **Applied AI Integration with LangChain.js & Google Gemini**: Deliver three structured AI tools—**AI Resume Analyzer**, **AI Interview Generator**, and **AI Email Generator**—built with `@langchain/core`, `@langchain/google-genai`, and Zod schema validation, with graceful degradation when AI credentials are unavailable.
7. **Cloud-Ready Production Deployment**: Architect the frontend and backend for seamless deployment on **Vercel**, **Render**, and **MongoDB Atlas**.

### 1.3 Target Audience & Stakeholder Personas
InternTrack AI serves four distinct academic and administrative personas within a college ecosystem:

#### A. Students (Primary End Users)
- **Who they are**: Undergraduate and postgraduate students (e.g., B.Tech CSE, IT, ECE) actively seeking summer/winter internships or completing mandatory industrial training credits.
- **Pain points addressed**: Scattered job tracking spreadsheets, uncertainty over resume-to-JD alignment, lack of structured interview preparation, missed follow-up emails, and manual submission of weekly training logs and offer letters.
- **Value delivered**: A personal dashboard with status analytics, one-click application tracking from campus drives, structured weekly journals, secure document uploads, and an integrated AI Career Studio powered by their saved resume text and target job descriptions.

#### B. Faculty Mentors (Academic Evaluators)
- **Who they are**: Department faculty members assigned to monitor students' industrial training performance, verify internship authenticity, and grade/review weekly progress reports.
- **Pain points addressed**: Collecting weekly progress logs over email, manually checking whether students completed required internship hours, and lacking visibility into department-wide participation.
- **Value delivered**: A centralized Students Directory, weekly log review panel with mentor feedback, document preview access for offer letters/certificates, and department-level analytics.

#### C. Training & Placement Officers — TPO (Placement Cell)
- **Who they are**: Institutional placement coordinators responsible for inviting partner companies, publishing campus internship drives, tracking batch placement rates, and verifying student offers.
- **Pain points addressed**: Tracking which students got shortlisted/placed across companies, publishing drive eligibility criteria cleanly, and auditing verified vs. pending applications.
- **Value delivered**: A dedicated **Companies & Drives** publishing workflow, campus-wide placement funnel charts, verification queue (`Verified`, `Pending`, `Needs Revision`), and department/batch filters.

#### D. System Administrators — Admin (Institutional IT / Cell Leads)
- **Who they are**: College system administrators overseeing platform security, user role assignments, academic structure, and account recovery.
- **Pain points addressed**: Managing user permissions across faculty/TPO/students, maintaining active departments and batches, and issuing secure password reset tokens when users lose account access.
- **Value delivered**: Complete system access including a **Users & Roles** console, **Department & Batch Management**, password reset token generation, and full access to all analytics and drive controls.

### 1.4 Scope of Functional Capabilities
- **Authentication & Security**: User registration with role-appropriate access codes, JWT bearer authentication, bcrypt password salting/hashing, authenticated password change, and token-based password reset.
- **Application & Drive Management**: Full CRUD operations, live search, multi-criteria filtering (status, verification status, work mode), sorting, and TPO-to-student drive application linking.
- **Weekly Progress Tracking**: Unique per-application, per-week logs capturing dates, hours worked, tasks completed, learnings, challenges, and faculty review status (`Submitted`, `Reviewed`, `Needs Update`).
- **Secure Document Management**: Multer file handling enforcing file-type allowlists (`PDF`, `PNG`, `JPG`, `JPEG`, `WEBP`) and a 5 MB limit, with authorization checks so only the owning student or authorized staff (`Faculty`, `TPO`, `Admin`) can view uploaded documents.
- **Applied AI & Persistence**: LangChain prompt templates piped into Gemini `withStructuredOutput` (Zod) to guarantee consistent JSON outputs stored in MongoDB (`AiHistory`) for later review.

---

## 2. System Architecture

### 2.1 Architecture Layers
InternTrack AI follows a clean, four-tier modular architecture separating presentation, API gateway/middleware, business/AI services, and persistent storage:

1. **Presentation Layer (Frontend – React + Vite + Tailwind CSS)**
   - Single-Page Application (SPA) hosted on Vercel.
   - `AuthContext` manages JWT tokens and role-based route protection (`ProtectedRoute`).
   - Recharts renders interactive funnel, trend, and department comparison visualizations.
   - Axios client (`frontend/src/api/client.js`) attaches `Authorization: Bearer <token>` headers and streams authenticated binary blobs for PDF/image previews.

2. **API & Middleware Layer (Backend – Express.js)**
   - Hosted on Render (`backend/src/app.js`).
   - Security & observability middleware: `helmet`, `cors` (strict origin allowlist via `CLIENT_URL`), `morgan`, and JSON body parsing.
   - `authenticate` verifies JWT signatures and loads the active `User`.
   - `authorizeRoles(...)` enforces RBAC per route (`student`, `faculty`, `tpo`, `admin`, `coordinator`).
   - `uploadDocument` (Multer) validates file MIME types, extensions, and 5 MB size constraints.

3. **Business Logic & Applied AI Service Layer**
   - Domain controllers (`authController`, `applicationController`, `logController`, `coordinatorController`, `driveController`, `adminController`, `aiController`) encapsulate validation, ownership rules, and aggregation pipelines.
   - `langchainService.js` orchestrates `@langchain/core` (`ChatPromptTemplate`) and `@langchain/google-genai` (`ChatGoogleGenerativeAI`) with Zod schemas (`resumeAnalysisSchema`, `interviewPrepSchema`, `emailGeneratorSchema`).

4. **Data & Storage Layer**
   - **MongoDB Atlas** via **Mongoose ODM** stores normalized collections (`users`, `applications`, `weeklylogs`, `drives`, `departments`, `batches`, `aihistories`) with compound indexes.
   - Local/mounted disk (`backend/uploads/`) stores uploaded offer letters and completion certificates, with `USE_IN_MEMORY_DB=true` available for offline automated testing.

### 2.2 Architecture Flow

```mermaid
flowchart TD
    U["User Browser (Student / Faculty / TPO / Admin)"] -->|HTTPS / SPA Routes| FE["Frontend: React + Vite + Tailwind CSS (Vercel)"]
    FE -->|REST JSON + JWT Bearer Token| API["Backend: Node.js + Express.js (Render)"]

    subgraph Middleware ["Express Middleware Pipeline"]
        CORS["CORS & Helmet Security"] --> AUTH["JWT Authenticate + RBAC authorizeRoles"]
        AUTH --> MULTER["Multer Upload Validator (PDF/Image <= 5MB)"]
    end

    API --> Middleware
    Middleware --> CTRL["Domain Controllers (Auth, Apps, Logs, Drives, Admin, Coordinator)"]
    Middleware --> AICTRL["AI Controller (/api/ai/*)"]

    CTRL -->|Mongoose ODM| DB[("MongoDB Atlas")]
    CTRL -->|File Read/Write| FS[("Document Storage: backend/uploads/")]

    AICTRL --> LC["LangChain.js Service (ChatPromptTemplate + Zod Structured Output)"]
    LC -->|HTTPS API Key| GEM["Google Gemini API (gemini-2.5-flash)"]
    AICTRL -->|Save Prompt & Output History| DB
```

---

## 3. Main Modules

### Module 1: User and Role Management

#### Four Primary Roles and Permissions

| Role | Code Identifier | Permissions & Responsibilities |
| --- | --- | --- |
| **Admin** | `admin` | Complete system access: manage all users and assign roles, create/delete departments and batches, generate password reset tokens, manage drives, verify applications, review logs, and view campus analytics. |
| **TPO** | `tpo` | Companies, drives, and placements: publish/close company internship drives, add departments/batches, verify student offer letters and applications, monitor student directories, and view placement analytics. |
| **Faculty** | `faculty` | Training and student performance: inspect student profiles, review weekly internship progress logs with mentor feedback, verify internship applications/certificates, and view analytics. |
| **Student** | `student` | Personal profile and placement activities: manage personal profile & default resume text, browse/apply to campus drives, CRUD internship applications, upload offer letters/certificates, submit weekly logs, and use AI Career Studio. |

*(Legacy `coordinator` role is also retained for backward compatibility with staff verification workflows.)*

#### Implemented Features
- **Login / Logout**: JWT-based sign-in (`/login`) and client/session logout via `AuthContext`.
- **JWT Authentication**: Stateless bearer tokens signed with `JWT_SECRET` and configurable expiry (`JWT_EXPIRES_IN`).
- **Role-Based Authorization**: Server-side route protection via `authorizeRoles(...)` and frontend `ProtectedRoute` guards.
- **Password Reset**:
  - Authenticated password change (`PUT /api/auth/change-password`) on `/profile`.
  - Self-service forgot/reset workflow (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`) using SHA-256 hashed 30-minute expiry tokens, paired with Admin reset token issuance (`POST /api/admin/users/:id/reset-token`).
- **Profile Management**: Update contact details, roll number, department, batch, graduation year, skills, bio, and default resume text (`PUT /api/auth/profile`).
- **Department and Batch Management**: Admin & TPO management of academic departments (`Department` schema) and graduation batches (`Batch` schema) at `/admin/academics`.

### Module 2: Internship Applications, Drives & Verification
- **Company Internship Drives**: TPO/Admin publish open drives with stipend, eligibility departments, batch year, deadline, and description; students apply in one click (`POST /api/drives/:id/apply`).
- **Application Lifecycle CRUD**: Track status transitions across `Applied`, `Assessment`, `Interview`, `Offered`, `Ongoing`, `Completed`, `Rejected` with keyword search and multi-filter controls.
- **Verification & Documents**: Upload and preview Offer Letters and Completion Certificates; staff update verification status (`Pending`, `Verified`, `Needs Revision`) with coordinator remarks.

### Module 3: Weekly Internship Progress Logs & Analytics
- Weekly log submissions capturing week number, start/end dates, hours worked, summary, tasks completed, learnings, and challenges.
- Faculty/Staff review workflow (`Submitted`, `Reviewed`, `Needs Update`) with mentor feedback.
- Interactive Recharts dashboards for student application funnels, 6-month trends, and institutional department participation.

### Module 4: Applied AI Career Studio (LangChain.js + Gemini)
- **AI Resume Analyzer**: Structured comparison of resume text vs. job description returning `matchScore`, `summary`, `matchingSkills`, `missingSkills`, `improvementSuggestions`, and `atsKeywordsToAdd`.
- **AI Interview Generator**: Role- and company-specific interview questions categorized by `Technical`, `Behavioral`, `Role-Specific`, and `System / Problem Solving` with difficulty tags, sample answers, and talking points.
- **AI Email Generator**: Professional outreach, follow-up, thank-you, and offer acceptance email drafts with subject lines and sending tips.

---

## 4. Database Design

### 4.1 Collections and Schemas (MongoDB / Mongoose)

1. **`User`** (`backend/src/models/User.js`)
   - `_id` (ObjectId, PK), `name`, `email` (unique), `password` (bcrypt hash, `select: false`), `role` (`student | faculty | tpo | admin | coordinator`), `rollNumber`, `department`, `batch`, `graduationYear`, `phone`, `skills[]`, `bio`, `resumeText`, `resetPasswordToken`, `resetPasswordExpires`, `timestamps`.
2. **`Application`** (`backend/src/models/Application.js`)
   - `_id` (ObjectId, PK), `student` (ObjectId -> `User`), `company`, `role`, `location`, `workMode`, `stipend`, `status` (`Applied..Rejected`), `appliedDate`, `startDate`, `endDate`, `jobUrl`, `jobDescription`, `notes`, `offerLetter` (`{filename, originalName, mimeType, size, uploadedAt}`), `completionCertificate`, `verificationStatus` (`Pending | Verified | Needs Revision`), `coordinatorRemarks`, `verifiedBy` (ObjectId -> `User`), `verifiedAt`, `timestamps`.
3. **`WeeklyLog`** (`backend/src/models/WeeklyLog.js`)
   - `_id` (ObjectId, PK), `student` (ObjectId -> `User`), `application` (ObjectId -> `Application`), `weekNumber` (unique compound index with `application`), `weekStartDate`, `weekEndDate`, `hoursWorked`, `summary`, `tasksCompleted`, `learnings`, `challenges`, `mentorFeedback`, `reviewStatus` (`Submitted | Reviewed | Needs Update`), `timestamps`.
4. **`Drive`** (`backend/src/models/Drive.js`)
   - `_id` (ObjectId, PK), `company`, `role`, `location`, `workMode`, `stipend`, `eligibleDepartments[]`, `eligibleBatchYear`, `deadline`, `applyUrl`, `description`, `status` (`Open | Closed`), `postedBy` (ObjectId -> `User`), `timestamps`.
5. **`Department`** (`backend/src/models/Department.js`)
   - `_id` (ObjectId, PK), `name` (unique), `code` (unique uppercase), `hodName`, `description`, `timestamps`.
6. **`Batch`** (`backend/src/models/Batch.js`)
   - `_id` (ObjectId, PK), `name` (unique), `graduationYear`, `department`, `isActive`, `timestamps`.
7. **`AiHistory`** (`backend/src/models/AiHistory.js`)
   - `_id` (ObjectId, PK), `user` (ObjectId -> `User`), `toolType` (`resume_analyzer | interview_generator | email_generator`), `title`, `inputSummary`, `result`, `modelUsed`, `timestamps`.

### 4.2 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USER ||--o{ APPLICATION : "submits (student)"
    USER ||--o{ APPLICATION : "verifies (verifiedBy)"
    USER ||--o{ WEEKLY_LOG : "writes (student)"
    USER ||--o{ DRIVE : "publishes (postedBy)"
    USER ||--o{ AI_HISTORY : "generates"
    APPLICATION ||--o{ WEEKLY_LOG : "tracks weekly logs"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        string rollNumber
        string department
        string batch
        number graduationYear
        string[] skills
    }

    APPLICATION {
        ObjectId _id PK
        ObjectId student FK
        string company
        string role
        string status
        string workMode
        string verificationStatus
        object offerLetter
        object completionCertificate
        ObjectId verifiedBy FK
    }

    WEEKLY_LOG {
        ObjectId _id PK
        ObjectId student FK
        ObjectId application FK
        number weekNumber
        date weekStartDate
        date weekEndDate
        number hoursWorked
        string reviewStatus
        string mentorFeedback
    }

    DRIVE {
        ObjectId _id PK
        string company
        string role
        string workMode
        string status
        date deadline
        ObjectId postedBy FK
    }

    DEPARTMENT {
        ObjectId _id PK
        string name UK
        string code UK
        string hodName
    }

    BATCH {
        ObjectId _id PK
        string name UK
        number graduationYear
        string department
        boolean isActive
    }

    AI_HISTORY {
        ObjectId _id PK
        ObjectId user FK
        string toolType
        string title
        object result
        string modelUsed
    }
```

---

## 5. REST API Design

Base URL: `/api`

| HTTP Method | Endpoint | Access / Role | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check & Gemini AI configuration status |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT + profile |
| `POST` | `/api/auth/register` | Public | Register `student`, `faculty`, `tpo`, or `admin` |
| `POST` | `/api/auth/forgot-password` | Public | Request a 30-minute password reset token |
| `POST` | `/api/auth/reset-password` | Public | Reset password using one-time reset token |
| `GET` | `/api/auth/me` | Authenticated | Fetch current authenticated user profile |
| `PUT` | `/api/auth/profile` | Authenticated | Update profile, skills, batch, and resume text |
| `PUT` | `/api/auth/change-password` | Authenticated | Change password using current password |
| `GET` | `/api/students` | `admin`, `tpo`, `faculty`, `coordinator` | Get students directory with placement & log stats |
| `GET` | `/api/applications` | `student` | List, search, filter, and sort student applications |
| `GET` | `/api/applications/stats` | `student` | Student dashboard metrics, funnel & monthly charts |
| `POST` | `/api/applications` | `student` | Create a new internship application |
| `PUT` | `/api/applications/:id` | `student` | Update an existing internship application |
| `DELETE` | `/api/applications/:id` | `student` / Staff | Delete an application and its weekly logs |
| `POST` | `/api/applications/:id/documents/:docType` | `student` | Upload `offerLetter` or `completionCertificate` |
| `GET` | `/api/applications/:id/documents/:docType` | Owner / Staff | Download/preview uploaded document securely |
| `GET` | `/api/logs` | `student` | List weekly internship progress logs |
| `POST` | `/api/logs` | `student` | Submit a new weekly progress log |
| `PUT` | `/api/logs/:id` | `student` | Edit an existing weekly progress log |
| `DELETE` | `/api/logs/:id` | `student` / Staff | Delete a weekly progress log |
| `GET` | `/api/drives` | Authenticated | List and filter company internship drives |
| `POST` | `/api/drives` | `tpo`, `admin`, `coordinator` | Publish a new company internship drive |
| `PATCH` | `/api/drives/:id/status` | `tpo`, `admin`, `coordinator` | Toggle drive status (`Open` / `Closed`) |
| `POST` | `/api/drives/:id/apply` | `student` | Apply to an open drive and create tracked application |
| `GET` | `/api/coordinator/analytics` | Staff (`admin`, `tpo`, `faculty`, `coordinator`) | Institutional placement & department analytics |
| `GET` | `/api/coordinator/applications` | Staff | Search/filter all student applications |
| `PATCH` | `/api/coordinator/applications/:id/verify` | Staff | Verify or flag application with remarks |
| `GET` | `/api/coordinator/students/:id` | Staff | Inspect student applications and weekly logs |
| `PATCH` | `/api/coordinator/logs/:id/review` | Staff | Review weekly log and add mentor feedback |
| `GET` | `/api/admin/meta` | Authenticated | List academic departments and batches |
| `POST` | `/api/admin/departments` | `admin`, `tpo` | Create an academic department |
| `POST` | `/api/admin/batches` | `admin`, `tpo` | Create a graduation batch |
| `GET` | `/api/admin/users` | `admin` | List and filter all platform users |
| `PATCH` | `/api/admin/users/:id` | `admin` | Update user role, department, or batch |
| `POST` | `/api/admin/users/:id/reset-token` | `admin` | Generate one-time password reset token for a user |
| `GET` | `/api/ai/status` | Authenticated | Check LangChain + Gemini availability |
| `POST` | `/api/ai/resume-analyzer` | Authenticated | Analyze resume text against job description |
| `POST` | `/api/ai/interview-generator` | Authenticated | Generate interview questions and sample answers |
| `POST` | `/api/ai/email-generator` | Authenticated | Draft professional internship emails |
| `GET` | `/api/ai/history` | Authenticated | Fetch user's past AI generations |

---

## 6. Recommended Development Phases

| Phase | Development Scope | Planned Duration | Implemented Deliverables |
| --- | --- | --- | --- |
| **Phase 1** | **Requirements & UI Design** | 2 days | SaaS dashboard layout, navy/blue theme, responsive sidebar navigation, student & staff wireframes, Tailwind CSS v4 component library, Recharts visualizations. |
| **Phase 2** | **Authentication, User Management & Core Modules** | 1 week | Mongoose schemas (`User`, `Application`, `WeeklyLog`, `Drive`, `Department`, `Batch`, `AiHistory`), JWT & bcrypt auth, 4-role RBAC (`Admin`, `TPO`, `Faculty`, `Student`), password reset, department/batch management, Multer uploads, and LangChain.js + Gemini AI Career Studio. |
| **Phase 3** | **Testing & Deployment** | 2 days | Node integration test suite (`supertest` + `mongodb-memory-server`), Vite production bundling, MongoDB Atlas configuration, Render backend deployment, and Vercel frontend deployment. |

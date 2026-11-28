# ABES Engineering College, Ghaziabad (College Code - 032)
# FSD PROJECT – System Design Document
## Project Title: InternTrack – Smart Student Internship Management System

**Submitted By:** ABHINAV SINGH, ABHISHEK SINGH | **Branch & Section:** CSE – CSE11 | **Live URL:** https://student-internship-tracker-i80l.onrender.com

---

## 1. Project Overview

### 1.1 Introduction and Problem Statement
In engineering colleges and university placement cells, managing student internships is traditionally fragmented across spreadsheets, email threads, messaging groups, and static document folders. Students apply to dozens of off-campus and on-campus opportunities across varying timelines and frequently lose track of application stages, assessment deadlines, interview notes, and recruiter follow-ups. Simultaneously, Training & Placement Officers (TPOs), faculty mentors, and department administrators struggle to maintain a centralized view of which students have received offers, which internships are ongoing, whether weekly progress logs are submitted on schedule, and whether official offer letters and completion certificates have been verified.

**InternTrack – Smart Student Internship Management System** addresses this challenge with a clean, responsive React web application tailored for university placement workflows. Built with React 19, Vite, Tailwind CSS v4, React Router, and Recharts, InternTrack provides dedicated role-based portals for **Admin**, **TPO**, **Faculty**, and **Student** users.

### 1.2 Objectives
1. **Centralized Internship Lifecycle Tracking**: Track applications across seven structured stages (`Applied`, `Assessment`, `Interview`, `Offered`, `Ongoing`, `Completed`, `Rejected`).
2. **Role-Based Governance**: Enforce role-specific views and permissions across four primary institutional roles (**Admin**, **TPO**, **Faculty**, **Student**).
3. **Document Verification & Weekly Logs**: Enable offer letter and completion certificate uploads/previews paired with weekly progress logs and mentor feedback.
4. **Campus Placement Drives & Academic Structure**: Allow TPOs and Admins to publish company drives, manage departments and graduation batches, and let students apply in one click.
5. **Data Visualization**: Provide interactive application funnel charts, monthly activity trends, and department participation charts.

### 1.3 Target Audience & Stakeholder Personas
- **Students**: Track applications, apply to campus drives, upload offer letters and completion certificates, submit weekly logs, and update profiles.
- **Faculty Mentors**: Monitor assigned students, review weekly progress logs with mentor feedback, and verify internship records.
- **Training & Placement Officers (TPO)**: Publish company internship drives, manage departments/batches, verify student applications, and track placement metrics.
- **System Administrators (Admin)**: Complete system access including user & role management, department/batch administration, password reset token generation, and placement analytics.

---

## 2. System Architecture

### 2.1 Architecture Layers
1. **UI & Presentation Layer (`frontend/src/pages/`, `frontend/src/components/`)**:
   - React 19 + Tailwind CSS v4 components, modals, status badges, responsive sidebar navigation, and Recharts charts.
2. **Routing & Access Control Layer (`frontend/src/App.jsx`, `frontend/src/context/AuthContext.jsx`)**:
   - React Router v7 with `ProtectedRoute` guards enforcing role permissions (`student`, `faculty`, `tpo`, `admin`).
3. **Client Data Store & Persistence Layer (`frontend/src/api/client.js`)**:
   - Structured in-browser `localStorage` data store (`interntrack_db_v1`) pre-seeded with demo users, applications, weekly logs, drives, departments, and batches, plus `FileReader` data-URL document previews.

### 2.2 Architecture Flow

```mermaid
flowchart TD
    U["User Browser (Student / Faculty / TPO / Admin)"] --> R["React Router v7 + ProtectedRoute"]
    R --> AUTH["AuthContext (Session & Role State)"]
    R --> PAGES["Role Portals (Dashboards, Drives, Applications, Logs, Admin)"]
    PAGES --> CLIENT["Client API Store (frontend/src/api/client.js)"]
    CLIENT --> LS[("Browser localStorage (interntrack_db_v1)")]
```

---

## 3. Main Modules

### Module 1: User and Role Management

| Role | Code Identifier | Permissions & Responsibilities |
| --- | --- | --- |
| **Admin** | `admin` | Complete system access: manage users and roles, create/delete departments and batches, issue password reset tokens, manage drives, verify applications, and view analytics. |
| **TPO** | `tpo` | Companies, drives, and placements: publish/close company internship drives, add departments/batches, verify student applications, and view analytics. |
| **Faculty** | `faculty` | Training and student performance: inspect student directories, review weekly progress logs with mentor feedback, and verify internship records. |
| **Student** | `student` | Personal profile and placement activities: manage profile, browse/apply to campus drives, CRUD applications, upload documents, and submit weekly logs. |

**Features**:
- Login / Logout (`LoginPage.jsx`, `AuthContext.jsx`)
- Role-based authorization (`ProtectedRoute`, `Sidebar.jsx`)
- Password reset (`ForgotPasswordPage.jsx`, `ProfilePage.jsx` Change Password, Admin reset token generation)
- Profile management (`ProfilePage.jsx`)
- Department and batch management (`AcademicsAdminPage.jsx`)

---

## 4. Client Data Schema & ER Diagram

```mermaid
erDiagram
    USER ||--o{ APPLICATION : "submits"
    USER ||--o{ WEEKLY_LOG : "writes"
    USER ||--o{ DRIVE : "publishes"
    APPLICATION ||--o{ WEEKLY_LOG : "tracks"

    USER {
        string _id PK
        string name
        string email UK
        string role
        string rollNumber
        string department
        string batch
        number graduationYear
    }

    APPLICATION {
        string _id PK
        string student FK
        string company
        string role
        string status
        string workMode
        string verificationStatus
        object offerLetter
        object completionCertificate
    }

    WEEKLY_LOG {
        string _id PK
        string student FK
        string application FK
        number weekNumber
        string weekStartDate
        string weekEndDate
        number hoursWorked
        string reviewStatus
    }

    DRIVE {
        string _id PK
        string company
        string role
        string workMode
        string status
        string deadline
        string postedBy FK
    }

    DEPARTMENT {
        string _id PK
        string name UK
        string code UK
        string hodName
    }

    BATCH {
        string _id PK
        string name UK
        number graduationYear
        string department
    }
```

---

## 5. Client Store Interface (REST-Style Endpoints)

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/login` | Authenticate user session |
| `POST` | `/auth/register` | Register student, faculty, TPO, or admin |
| `POST` | `/auth/forgot-password` | Request one-time password reset token |
| `POST` | `/auth/reset-password` | Reset password with token |
| `PUT` | `/auth/profile` | Update user profile details |
| `PUT` | `/auth/change-password` | Change password |
| `GET` | `/students` | Fetch students directory with stats |
| `GET` / `POST` / `PUT` / `DELETE` | `/applications` | Application CRUD and document uploads |
| `GET` / `POST` / `PUT` / `DELETE` | `/logs` | Weekly internship progress logs |
| `GET` / `POST` / `PATCH` / `DELETE` | `/drives` | Company internship drives and 1-click apply |
| `GET` / `POST` / `PATCH` / `DELETE` | `/admin/*` | Departments, batches, and user role management |

---

## 6. Recommended Development Phases

| Phase | Development | Duration |
| --- | --- | --- |
| **1** | Requirements and UI design | 2 days |
| **2** | Authentication and user management | 1 week |
| **3** | Testing and deployment | 2 days |

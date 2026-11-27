# InternTrack – Smart Student Internship Management System

InternTrack is a frontend web application designed for university students, faculty mentors, Training & Placement Officers (TPOs), and system administrators. Students can browse campus internship drives, manage applications, log weekly progress, and upload offer letters and completion certificates. Staff roles get centralized portals to publish drives, manage departments and batches, review weekly logs, and verify official internship records.

---

## Live Deployment (Render)

- **Live Render URL**: https://student-internship-tracker-i80l.onrender.com

---

## User Login Credentials (All Roles)

Sign in on **https://student-internship-tracker-i80l.onrender.com/login** (or use the quick-fill buttons on the login page):

| Role | Username / Email | Password | Permissions & Scope |
| --- | --- | --- | --- |
| **Admin** | `admin@interntrack.edu` | `Password123!` | Complete system access: user & role management, department/batch setup, password reset tokens, drives, and analytics |
| **Student** | `aarav.sharma@interntrack.edu` | `Password123!` | Student dashboard, internship drives, application CRUD, document uploads, weekly logs, and profile |
| **TPO** | `tpo@interntrack.edu` | `Password123!` | Companies & internship drives, department/batch management, application verification, student directory, and analytics |
| **Faculty** | `faculty@interntrack.edu` | `Password123!` | Training & student performance monitoring, weekly log reviews with mentor feedback, and application verification |

- **Admin Username**: `admin@interntrack.edu`
- **Admin Password**: `Password123!`
- **Student Username**: `aarav.sharma@interntrack.edu`
- **Student Password**: `Password123!`

*(New accounts can also be registered at `/register`; staff roles `faculty`, `tpo`, and `admin` use access code `INTERNTRACK-COORD-2026`.)*

---

## Key Features

- **Role-Based Access Control (RBAC)**: Supports four primary roles—**Admin**, **TPO**, **Faculty**, and **Student**—with role-specific dashboards and navigation guards.
- **Password Management**: Authenticated password change (`My Profile`), self-service password reset (`/forgot-password`), and Admin one-time reset token generation.
- **Student Dashboard**: Application statistics, status funnel bar chart, monthly activity area chart, recent applications, and logged hours summary.
- **Companies & Internship Drives**: TPO and Admin publish campus drives; students apply and track them in one click.
- **Application Lifecycle Tracking**: Full CRUD across 7 statuses (`Applied`, `Assessment`, `Interview`, `Offered`, `Ongoing`, `Completed`, `Rejected`), with search and multi-filter controls.
- **Document Uploads**: Upload and preview Offer Letters and Completion Certificates (`PDF`, `PNG`, `JPG`, `WEBP`).
- **Weekly Progress Logs**: Structured weekly reports tracking hours worked, tasks completed, learnings, challenges, and faculty mentor feedback.
- **Department & Batch Management**: Manage institutional departments and graduation batches.

---

## Tech Stack

- **Frontend Framework**: React 19, Vite 6
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Routing**: React Router v7
- **Data Visualization**: Recharts
- **State & Persistence**: React Context (`AuthContext`) + Browser `localStorage` store
- **Deployment**: Render Static Site

---

## Project Structure

```
StudentInternshipTracker/
├── README.md
├── SYSTEM_DESIGN.md
├── render.yaml
├── .gitignore
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/client.js            # Client-side localStorage store & pre-seeded demo data
        ├── context/AuthContext.jsx  # Role-based authentication & session management
        ├── components/              # Layout, sidebar, modals, badges, stat cards
        └── pages/                   # Student, Faculty/TPO, Admin, Drives, Auth, and Profile pages
```

---

## Local Setup Instructions

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

To build for production:
```bash
cd frontend
npm run build
```

---

## Deployment on Render (Static Site)

1. In **Render**, create a **New -> Static Site** connected to this repository.
2. Configure:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
3. Under **Redirects/Rewrites**, add:
   - **Source**: `/*` -> **Destination**: `/index.html` -> **Action**: `Rewrite`

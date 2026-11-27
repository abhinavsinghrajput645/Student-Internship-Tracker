# InternTrack AI – Smart Student Internship Management System

InternTrack AI is a full-stack web application and Applied AI platform designed for university students, faculty mentors, Training & Placement Officers (TPOs), and system administrators. Students can browse campus internship drives, manage applications, log weekly progress, upload offer letters and completion certificates, and prepare with LangChain.js + Google Gemini AI tools. Staff roles get centralized portals to publish drives, manage departments and batches, review weekly logs, and verify official internship records.

---

## Live Deployment (Render)

- **Live Website URL (Render)**: https://student-internship-tracker-i80l.onrender.com
- **API Health Check**: https://student-internship-tracker-i80l.onrender.com/api/health

> **Note**: Render's free tier spins down after inactivity, so the first request may take 30–50 seconds to wake up.

---

## User Login Credentials (All Roles)

Sign in on **https://student-internship-tracker-i80l.onrender.com/login**:

| Role | Username / Email | Password | Permissions & Scope |
| --- | --- | --- | --- |
| **Admin** | `admin@interntrack.edu` | `Password123!` | Complete system access: user & role management, department/batch setup, password reset tokens, drives, and analytics |
| **Student** | `aarav.sharma@interntrack.edu` | `Password123!` | Student dashboard, internship drives, application CRUD, document uploads, weekly logs, profile, and AI Career Studio |
| **TPO** | `tpo@interntrack.edu` | `Password123!` | Companies & internship drives, department/batch management, application verification, student directory, and analytics |
| **Faculty** | `faculty@interntrack.edu` | `Password123!` | Training & student performance monitoring, weekly log reviews with mentor feedback, and application verification |

- **Admin Username**: `admin@interntrack.edu`
- **Admin Password**: `Password123!`
- **Student Username**: `aarav.sharma@interntrack.edu`
- **Student Password**: `Password123!`

*(New accounts can also be registered at `/register`; staff roles `faculty`, `tpo`, and `admin` require the configured institutional access code.)*

---

## Key Features

### Core Internship Management & Role Dashboards
- **Role-Based Access Control (RBAC)**: JWT and bcrypt authentication supporting four primary roles: **Admin**, **TPO**, **Faculty**, and **Student**.
- **Password Management**: Authenticated password change (`My Profile`), self-service password reset (`/forgot-password`), and Admin one-time reset token generation.
- **Student Dashboard**: Real-time statistics, application funnel bar chart, monthly activity trend chart, recent applications, and logged hours summary.
- **Companies & Internship Drives**: TPO and Admin publish campus drives; students apply and track them in one click.
- **Application Lifecycle Tracking**: Full CRUD for internship applications across 7 statuses:
  `Applied`, `Assessment`, `Interview`, `Offered`, `Ongoing`, `Completed`, `Rejected`.
- **Search, Filters & Sorting**: Filter by status, verification status, work mode (`Remote`, `Hybrid`, `Onsite`), and keyword search.
- **Document Uploads**: Securely upload and preview Offer Letters and Completion Certificates (`PDF`, `PNG`, `JPG`, `WEBP`, up to 5 MB) with authenticated access checks.
- **Weekly Progress Logs**: Structured weekly reports tracking hours worked, completed tasks, learnings, challenges, and faculty mentor feedback.
- **Department & Batch Management**: Manage institutional departments and graduation batches.

### Applied AI Features (LangChain.js + Google Gemini)
All AI features use `@langchain/google-genai` (`ChatGoogleGenerativeAI`) and `@langchain/core` (`ChatPromptTemplate`, Zod structured outputs) backed by the Google Gemini API. Generation history is persisted per user in MongoDB (`AiHistory`).

1. **AI Resume Analyzer**: Compares resume text against a target job description (or auto-fills from a saved application) to compute a match score, matching skills, missing skills, ATS keywords, and actionable resume improvements.
2. **AI Interview Generator**: Generates tailored technical, behavioral, and role-specific interview questions with suggested answers and key talking points.
3. **AI Email Generator**: Drafts internship application, follow-up, post-interview thank-you, and offer acceptance emails using the student's profile and target company details.

> **Graceful Degradation Without AI Keys**: No fake or mock AI responses are ever returned. If `GEMINI_API_KEY` is omitted, `/api/ai/status` reports `configured: false`, AI endpoints return HTTP `503` with a clear message, and all core tracking, upload, logging, and staff workflows continue to operate normally.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide Icons
- **Backend**: Node.js, Express.js, Helmet, CORS, Morgan, Multer
- **Database**: MongoDB Atlas, Mongoose ODM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`)
- **AI**: LangChain.js (`@langchain/core`, `@langchain/google-genai`), Zod, Google Gemini API (`gemini-2.5-flash`)
- **Testing**: Node Test Runner, Supertest, MongoDB Memory Server
- **Deployment**: Render (unified frontend + API web service)

---

## Project Architecture

```
StudentInternshipTracker/
├── SYSTEM_DESIGN.md         # Complete System Design Document (Architecture, ER Diagram, APIs)
├── render.yaml              # Render deployment blueprint
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json         # Automatically builds frontend/dist on postinstall
│   ├── scripts/
│   │   └── build-frontend.js
│   ├── src/
│   │   ├── config/          # Environment loader & MongoDB connection
│   │   ├── controllers/     # Auth, applications, logs, coordinator, drives, admin, AI controllers
│   │   ├── middleware/      # JWT auth, RBAC, Multer uploads, error handler
│   │   ├── models/          # User, Application, WeeklyLog, Drive, Department, Batch, AiHistory
│   │   ├── routes/          # Express API routers
│   │   ├── services/        # LangChain.js + Gemini structured output chains
│   │   ├── utils/           # Seed script for demo accounts & sample data
│   │   ├── app.js           # Serves /api/* routes + React SPA from frontend/dist
│   │   └── server.js        # Server entrypoint
│   └── tests/               # Node test + Supertest integration tests
└── frontend/
    ├── .env.example
    ├── package.json
    └── src/
        ├── api/             # Axios client & authenticated file fetcher
        ├── components/      # Layout, sidebar, charts, modals, badges
        ├── context/         # AuthContext (JWT session persistence)
        └── pages/           # Student, Faculty/TPO, Admin, Drives, AI Studio, Auth, and Profile pages
```

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB Atlas** cluster URI (or `USE_IN_MEMORY_DB=true` for local testing)
- **Google Gemini API Key** (required for AI Career Studio)

### 2. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:
```bash
cp backend/.env.example backend/.env
```
Update `backend/.env`:
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/interntrack_ai?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
COORDINATOR_ACCESS_CODE=INTERNTRACK-COORD-2026
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Create `frontend/.env` from `frontend/.env.example`:
```bash
cp frontend/.env.example frontend/.env
```
```env
VITE_API_URL=http://localhost:5001/api
```

### 3. Install Dependencies & Seed Data
```bash
cd backend && npm install
cd ../frontend && npm install
cd ../backend && npm run seed
```

### 4. Run Locally
```bash
# Terminal 1 – Backend API
cd backend && npm run dev

# Terminal 2 – Frontend Dev Server
cd frontend && npm run dev
```
Open `http://localhost:5173` in your browser.

### 5. Run Tests & Production Build
```bash
# Backend integration tests
cd backend && npm test

# Frontend production build
cd frontend && npm run build
```

---

## Deployment on Render (Unified Web Service)

1. Connect this GitHub repository in **Render** -> **New Web Service**.
2. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install` *(automatically builds `frontend/dist` via `postinstall`)*
   - **Start Command**: `npm start`
3. Add environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://student-internship-tracker-i80l.onrender.com`, `COORDINATOR_ACCESS_CODE`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash`.

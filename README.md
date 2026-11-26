# InternTrack AI – Smart Student Internship Management System

InternTrack AI is a full-stack web application and Applied AI platform designed for university students and internship coordinators. Students can manage internship applications, log weekly progress, upload offer letters and completion certificates, and prepare with LangChain.js + Google Gemini AI tools. Faculty coordinators get a centralized portal to monitor students, review weekly logs, and verify official internship records.

---

## Key Features

### Full-Stack Internship Management
- **Role-Based Authentication**: JWT and bcrypt authentication supporting `student` and `coordinator` roles.
- **Student Dashboard**: Real-time statistics, application funnel bar chart, monthly activity trend chart, recent applications, and logged hours summary.
- **Application Lifecycle Tracking**: Full CRUD for internship applications across 7 statuses:
  `Applied`, `Assessment`, `Interview`, `Offered`, `Ongoing`, `Completed`, `Rejected`.
- **Search, Filters & Sorting**: Filter by status, verification status, work mode (`Remote`, `Hybrid`, `Onsite`), and keyword search.
- **Document Uploads**: Securely upload and preview Offer Letters and Completion Certificates (`PDF`, `PNG`, `JPG`, `WEBP`, up to 5 MB) with authenticated access checks.
- **Weekly Progress Logs**: Structured weekly reports tracking hours worked, completed tasks, learnings, challenges, and coordinator feedback.
- **Coordinator Portal**: Campus-wide analytics, department participation breakdown, verification queue (`Verified`, `Pending`, `Needs Revision`) with remarks, and student directory inspection.

### Applied AI Features (LangChain.js + Google Gemini)
All AI features use `@langchain/google-genai` (`ChatGoogleGenerativeAI`) and `@langchain/core` (`ChatPromptTemplate`, Zod structured outputs) backed by the Google Gemini API. Generation history is persisted per user in MongoDB (`AiHistory`).

1. **AI Resume Analyzer**: Compares resume text against a target job description (or auto-fills from a saved application) to compute a match score, matching skills, missing skills, ATS keywords, and actionable resume improvements.
2. **AI Interview Generator**: Generates tailored technical, behavioral, and role-specific interview questions with suggested answers and key talking points.
3. **AI Email Generator**: Drafts internship application, follow-up, post-interview thank-you, and offer acceptance emails using the student's profile and target company details.

> **Graceful Degradation Without AI Keys**: No fake or mock AI responses are ever returned. If `GEMINI_API_KEY` is omitted, `/api/ai/status` reports `configured: false`, AI endpoints return HTTP `503` with a clear message, and all core tracking, upload, logging, and coordinator workflows continue to operate normally.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide Icons
- **Backend**: Node.js, Express.js, Helmet, CORS, Morgan, Multer
- **Database**: MongoDB Atlas, Mongoose ODM
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`)
- **AI**: LangChain.js (`@langchain/core`, `@langchain/google-genai`), Zod, Google Gemini API
- **Deployment**: Vercel (Frontend) & Render (Backend)

---

## Project Architecture

```
StudentInternshipTracker/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/          # Environment loader & MongoDB connection
│   │   ├── controllers/     # Auth, applications, logs, coordinator, and AI controllers
│   │   ├── middleware/      # JWT auth, role checks, Multer uploads, error handler
│   │   ├── models/          # Mongoose schemas (User, Application, WeeklyLog, AiHistory)
│   │   ├── routes/          # Express API routers
│   │   ├── services/        # LangChain.js + Gemini structured output chains
│   │   ├── utils/           # Seed script for demo accounts & sample data
│   │   ├── app.js           # Express application setup
│   │   └── server.js        # Server entrypoint
│   └── tests/               # Node test + Supertest integration tests
├── frontend/
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json          # SPA routing configuration for Vercel
│   └── src/
│       ├── api/             # Axios client & authenticated file fetcher
│       ├── components/      # Layout, sidebar, charts, modals, badges
│       ├── context/         # AuthContext (JWT session persistence)
│       └── pages/           # Student, Coordinator, AI Studio, Auth, and Profile pages
├── render.yaml              # Render deployment blueprint
└── .gitignore
```

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB Atlas** cluster URI (or a local MongoDB instance)
- **Google Gemini API Key** (optional; required only for AI Career Studio)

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

### 3. Install Dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Seed Sample Data (Optional)
```bash
cd backend && npm run seed
```
This creates demo accounts in MongoDB:
- **Student**: `aarav.sharma@interntrack.edu` / `Password123!`
- **Coordinator**: `coordinator@interntrack.edu` / `Password123!`

### 5. Run Locally
In two terminals:
```bash
# Terminal 1 – Backend API
cd backend && npm run dev

# Terminal 2 – Frontend Dev Server
cd frontend && npm run dev
```
Open `http://localhost:5173` in your browser.

### 6. Run Tests & Production Build
```bash
# Backend integration tests
cd backend && npm test

# Frontend production build
cd frontend && npm run build
```

---

## API Overview

| Prefix | Purpose |
| --- | --- |
| `GET /api/health` | Health check and Gemini AI configuration status |
| `/api/auth` | Register, login, get current user, update profile |
| `/api/applications` | Student internship CRUD, dashboard stats, document upload/download |
| `/api/logs` | Weekly progress logs CRUD |
| `/api/coordinator` | Coordinator analytics, student directory, application verification, log reviews |
| `/api/ai` | LangChain + Gemini resume analyzer, interview generator, email generator, history |

---

## Deployment Guide

### Backend on Render
1. Push your repository to GitHub.
2. In **Render**, create a **New Web Service** connected to your repository.
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI` (from MongoDB Atlas)
   - `JWT_SECRET` (strong random secret)
   - `CLIENT_URL` (your deployed Vercel URL, e.g. `https://interntrack-ai.vercel.app`)
   - `COORDINATOR_ACCESS_CODE`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL=gemini-2.5-flash`
5. *(Optional for uploaded files)*: Render's default filesystem is ephemeral across deploys. Attach a Render **Persistent Disk** mounted at `/opt/render/project/src/backend/uploads` (or `uploads`) if you want uploaded PDFs/images to persist across restarts.

### Frontend on Vercel
1. In **Vercel**, import the same GitHub repository.
2. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Deploy. `frontend/vercel.json` handles client-side route rewrites automatically.

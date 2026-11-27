import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { getAiStatus } from "./services/langchainService.js";
import authRoutes from "./routes/authRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import coordinatorRoutes from "./routes/coordinatorRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import driveRoutes from "./routes/driveRoutes.js";
import { listStudents } from "./controllers/coordinatorController.js";
import { authenticate, authorizeRoles } from "./middleware/auth.js";
import { STAFF_ROLES } from "./models/User.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.clientUrls.includes(origin) || env.clientUrls.includes("*")) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  })
);

if (env.nodeEnv !== "test") {
  app.use(morgan("dev"));
}

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "InternTrack AI – Smart Student Internship Management System API",
    health: "/api/health",
    ai: getAiStatus(),
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "InternTrack AI API",
    timestamp: new Date().toISOString(),
    ai: getAiStatus(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/coordinator", coordinatorRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/drives", driveRoutes);
app.get("/api/students", authenticate, authorizeRoles(...STAFF_ROLES), listStudents);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

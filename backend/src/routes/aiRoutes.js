import { Router } from "express";
import {
  aiStatus,
  analyzeResume,
  generateInterview,
  generateEmail,
  getMyAiHistory,
} from "../controllers/aiController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/status", aiStatus);
router.get("/history", getMyAiHistory);
router.post("/resume-analyzer", analyzeResume);
router.post("/interview-generator", generateInterview);
router.post("/email-generator", generateEmail);

export default router;

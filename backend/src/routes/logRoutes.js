import { Router } from "express";
import {
  getMyLogs,
  createLog,
  updateLog,
  deleteLog,
} from "../controllers/logController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", authorizeRoles("student"), getMyLogs);
router.post("/", authorizeRoles("student"), createLog);
router.put("/:id", authorizeRoles("student"), updateLog);
router.delete("/:id", deleteLog);

export default router;

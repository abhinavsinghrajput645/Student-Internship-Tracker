import { Router } from "express";
import {
  listDrives,
  createDrive,
  updateDriveStatus,
  deleteDrive,
  applyToDrive,
} from "../controllers/driveController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();

router.use(authenticate);

router.get("/", listDrives);
router.post("/", authorizeRoles("tpo", "admin", "coordinator"), createDrive);
router.patch("/:id/status", authorizeRoles("tpo", "admin", "coordinator"), updateDriveStatus);
router.delete("/:id", authorizeRoles("tpo", "admin"), deleteDrive);
router.post("/:id/apply", authorizeRoles("student"), applyToDrive);

export default router;

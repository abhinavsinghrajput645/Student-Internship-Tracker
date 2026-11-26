import { Router } from "express";
import {
  getMyApplications,
  getStudentDashboardStats,
  createApplication,
  getApplicationById,
  updateApplication,
  deleteApplication,
  uploadApplicationDocument,
  downloadApplicationDocument,
} from "../controllers/applicationController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
import { uploadDocument } from "../middleware/upload.js";

const router = Router();

router.use(authenticate);

router.get("/stats", authorizeRoles("student"), getStudentDashboardStats);
router.get("/", authorizeRoles("student"), getMyApplications);
router.post("/", authorizeRoles("student"), createApplication);
router.get("/:id", getApplicationById);
router.put("/:id", authorizeRoles("student"), updateApplication);
router.delete("/:id", deleteApplication);
router.post(
  "/:id/documents/:docType",
  authorizeRoles("student"),
  uploadDocument.single("document"),
  uploadApplicationDocument
);
router.get("/:id/documents/:docType", downloadApplicationDocument);

export default router;

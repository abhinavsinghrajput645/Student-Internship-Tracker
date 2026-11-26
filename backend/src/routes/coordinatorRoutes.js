import { Router } from "express";
import {
  getCoordinatorAnalytics,
  listAllApplications,
  verifyApplication,
  listStudents,
  getStudentDetailForCoordinator,
  reviewStudentLog,
} from "../controllers/coordinatorController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";
import { STAFF_ROLES } from "../models/User.js";

const router = Router();

router.use(authenticate, authorizeRoles(...STAFF_ROLES));

router.get("/analytics", getCoordinatorAnalytics);
router.get("/applications", listAllApplications);
router.patch("/applications/:id/verify", verifyApplication);
router.get("/students", listStudents);
router.get("/students/:id", getStudentDetailForCoordinator);
router.patch("/logs/:id/review", reviewStudentLog);

export default router;

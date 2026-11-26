import { Router } from "express";
import {
  getAcademicMetadata,
  createDepartment,
  deleteDepartment,
  createBatch,
  deleteBatch,
  listAllUsers,
  updateUserRoleOrDepartment,
  generateUserResetToken,
} from "../controllers/adminController.js";
import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = Router();

// Available to all authenticated users for dropdowns
router.get("/meta", authenticate, getAcademicMetadata);

// Admin & TPO/Faculty department/batch management
router.post("/departments", authenticate, authorizeRoles("admin", "tpo"), createDepartment);
router.delete("/departments/:id", authenticate, authorizeRoles("admin"), deleteDepartment);
router.post("/batches", authenticate, authorizeRoles("admin", "tpo"), createBatch);
router.delete("/batches/:id", authenticate, authorizeRoles("admin"), deleteBatch);

// Admin complete system user & role management
router.get("/users", authenticate, authorizeRoles("admin"), listAllUsers);
router.patch("/users/:id", authenticate, authorizeRoles("admin"), updateUserRoleOrDepartment);
router.post(
  "/users/:id/reset-token",
  authenticate,
  authorizeRoles("admin"),
  generateUserResetToken
);

export default router;

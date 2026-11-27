import { Router } from "express";
import {
    adminLogin,
    updateAdminCredentials,
    getAdminOrders,
    updateAdminOrderStatus,
    addAdminMenuItem,
    updateAdminMenuItem,
    deleteAdminMenuItem
} from "../controllers/adminController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

// Public Admin Login
router.post("/login", adminLogin);

// Protected Admin Management Endpoints
router.use(protectAdmin);

// Admin Account Credentials Management
router.put("/credentials", updateAdminCredentials);

// Orders Management
router.get("/orders", getAdminOrders);
router.patch("/orders/:id/status", updateAdminOrderStatus);

// Menu Item Management
router.post("/menu", addAdminMenuItem);
router.put("/menu/:id", updateAdminMenuItem);
router.delete("/menu/:id", deleteAdminMenuItem);

export default router;

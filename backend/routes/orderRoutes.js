import { Router } from "express";
import {
    createOrder,
    listAllOrders,
    listMyOrders,
    trackOrder,
    updateOrderStatus
} from "../controllers/orderController.js";
import { authorize, optionalAuth, protect } from "../middleware/authMiddleware.js";

const router = Router();

// Customer Order creation
router.post("/", optionalAuth, createOrder);

// Customer Order tracking
router.get("/track/:identifier", trackOrder);
router.get("/my-orders", protect, listMyOrders);

// Admin operations
router.get("/admin/all", protect, authorize("admin"), listAllOrders);
router.patch("/:id/status", protect, authorize("admin"), updateOrderStatus);

// Customer live status by orderNumber or ID (placed last to prevent collision with named routes)
router.get("/:orderNumber", trackOrder);

export default router;

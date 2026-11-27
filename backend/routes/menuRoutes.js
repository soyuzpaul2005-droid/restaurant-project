import { Router } from "express";
import {
    createMenuItem,
    deleteMenuItem,
    getMenuItemById,
    listMenuItems,
    updateMenuItem,
    updateMenuItemAvailability
} from "../controllers/menuController.js";
import { authorize, optionalAuth, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", optionalAuth, listMenuItems);
router.get("/:id", getMenuItemById);
router.post("/", protect, authorize("admin"), createMenuItem);
router.put("/:id", protect, authorize("admin"), updateMenuItem);
router.patch("/:id/availability", protect, authorize("admin"), updateMenuItemAvailability);
router.delete("/:id", protect, authorize("admin"), deleteMenuItem);

export default router;

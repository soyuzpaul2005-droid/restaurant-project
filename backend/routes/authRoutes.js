import { Router } from "express";
import {
    getCurrentUser,
    loginUser,
    registerUser,
    updateCurrentUserProfile
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getCurrentUser);
router.patch("/me", protect, updateCurrentUserProfile);

export default router;

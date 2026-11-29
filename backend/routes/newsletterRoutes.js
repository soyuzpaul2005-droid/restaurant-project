import { Router } from "express";
import {
    listSubscribers,
    subscribeNewsletter
} from "../controllers/newsletterController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", subscribeNewsletter);
router.get("/", protect, authorize("admin"), listSubscribers);

export default router;

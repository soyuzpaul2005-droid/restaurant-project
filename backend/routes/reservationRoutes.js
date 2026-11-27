import { Router } from "express";
import {
    checkTableAvailability,
    createReservation,
    listAllReservations,
    listMyReservations,
    updateReservationStatus
} from "../controllers/reservationController.js";
import { authorize, optionalAuth, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/availability", checkTableAvailability);
router.post("/", optionalAuth, createReservation);
router.get("/my-reservations", protect, listMyReservations);
router.get("/", protect, authorize("admin"), listAllReservations);
router.patch("/:id/status", protect, updateReservationStatus);

export default router;

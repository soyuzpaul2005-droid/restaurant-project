import Reservation from "../models/Reservation.js";
import { RESERVATION_STATUSES, RESTAURANT_TABLES } from "../config/catalog.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { generateTrackingCode, isValidEmail } from "../utils/validators.js";

const ACTIVE_RESERVATION_STATUSES = ["pending", "confirmed", "seated"];

function findTableDefinition(tableId) {
    const normalized = String(tableId || "").trim().toUpperCase();
    return RESTAURANT_TABLES.find((t) => t.id === normalized) || null;
}

/**
 * Checks dining-room table availability for a given date and time slot.
 */
export async function checkTableAvailability(req, res) {
    const { date, time } = req.query;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !time) {
        throw new AppError("Query parameters date (YYYY-MM-DD) and time are required.", 400);
    }

    const existing = await Reservation.find({
        date,
        time: String(time).trim(),
        status: { $in: ACTIVE_RESERVATION_STATUSES }
    }).select("tableId").lean();

    const reservedIds = new Set(existing.map((r) => r.tableId));
    const tables = RESTAURANT_TABLES.map((table) => ({
        ...table,
        isAvailable: !reservedIds.has(table.id)
    }));

    res.status(200).json({
        success: true,
        date,
        time,
        tables
    });
}

/**
 * Creates a table reservation after verifying table capacity and preventing double-booking.
 */
export async function createReservation(req, res) {
    const {
        customerName,
        customerEmail,
        customerPhone,
        tableId = "T1",
        guests,
        date,
        time,
        specialRequests = ""
    } = req.body || {};

    if (!customerName || String(customerName).trim().length < 2) {
        throw new AppError("Customer name is required.", 400);
    }
    if (!isValidEmail(customerEmail)) {
        throw new AppError("A valid email address is required.", 400);
    }
    if (!customerPhone || String(customerPhone).trim().length < 7) {
        throw new AppError("A valid phone number is required.", 400);
    }

    const table = findTableDefinition(tableId);
    if (!table) {
        throw new AppError(`Invalid table selection: ${tableId}.`, 400);
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1) {
        throw new AppError("Guest count must be a positive integer.", 400);
    }
    if (guestCount > table.capacity) {
        throw new AppError(
            `${table.name} seats up to ${table.capacity} guests. Select a larger table.`,
            400
        );
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new AppError("Reservation date must be formatted as YYYY-MM-DD.", 400);
    }
    const todayIso = new Date().toISOString().split("T")[0];
    if (date < todayIso) {
        throw new AppError("Reservation date cannot be in the past.", 400);
    }
    if (!time || !String(time).trim()) {
        throw new AppError("Reservation time is required.", 400);
    }

    const normalizedTime = String(time).trim();
    const conflict = await Reservation.findOne({
        tableId: table.id,
        date,
        time: normalizedTime,
        status: { $in: ACTIVE_RESERVATION_STATUSES }
    }).lean();

    if (conflict) {
        throw new AppError(
            `${table.name} is already reserved for ${date} at ${normalizedTime}.`,
            409
        );
    }

    const reservation = await Reservation.create({
        reservationCode: generateTrackingCode("RES"),
        user: req.user ? req.user._id : null,
        customerName: String(customerName).trim(),
        customerEmail: customerEmail.trim().toLowerCase(),
        customerPhone: String(customerPhone).trim(),
        tableId: table.id,
        tableName: table.name,
        guests: guestCount,
        date,
        time: normalizedTime,
        specialRequests: String(specialRequests).trim(),
        status: "confirmed"
    });

    res.status(201).json({
        success: true,
        reservation,
        message: `Table ${table.id} confirmed for ${date} at ${normalizedTime}.`
    });
}

/**
 * Lists reservations for the currently authenticated customer.
 */
export async function listMyReservations(req, res) {
    const reservations = await Reservation.find({ user: req.user._id })
        .sort({ date: -1, time: -1 })
        .lean();

    res.status(200).json({
        success: true,
        count: reservations.length,
        reservations
    });
}

/**
 * Lists all reservations (admin only), optionally filtered by date or status.
 */
export async function listAllReservations(req, res) {
    const { date, status } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (status) {
        if (!RESERVATION_STATUSES.includes(status)) {
            throw new AppError(`Invalid reservation status filter: ${status}`, 400);
        }
        filter.status = status;
    }

    const reservations = await Reservation.find(filter)
        .sort({ date: 1, time: 1 })
        .lean();

    res.status(200).json({
        success: true,
        count: reservations.length,
        reservations
    });
}

/**
 * Updates reservation status (admins can change any status; owners can cancel their own).
 */
export async function updateReservationStatus(req, res) {
    const { status } = req.body || {};
    if (!status || !RESERVATION_STATUSES.includes(status)) {
        throw new AppError(`Status must be one of: ${RESERVATION_STATUSES.join(", ")}`, 400);
    }

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
        throw new AppError("Reservation not found.", 404);
    }

    const isAdmin = req.user.role === "admin";
    const isOwner = reservation.user && reservation.user.toString() === req.user._id.toString();

    if (!isAdmin) {
        if (!isOwner || status !== "cancelled") {
            throw new AppError("Only staff can perform this status update.", 403);
        }
    }

    reservation.status = status;
    await reservation.save();

    res.status(200).json({
        success: true,
        reservation
    });
}

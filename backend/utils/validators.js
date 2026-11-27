import crypto from "node:crypto";
import mongoose from "mongoose";

/**
 * Returns true if the given string is a valid MongoDB ObjectId.
 */
export function isValidObjectId(value) {
    return typeof value === "string" && mongoose.Types.ObjectId.isValid(value);
}

/**
 * Generates a prefixed short uppercase tracking code (e.g., KJF-482910).
 */
export function generateTrackingCode(prefix = "KJF") {
    const num = crypto.randomInt(10000, 99999);
    const suffix = crypto.randomBytes(1).toString("hex").toUpperCase();
    return `${prefix}-${num}${suffix}`;
}

/**
 * Escapes user-supplied regex metacharacters for safe case-insensitive Mongo queries.
 */
export function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Basic structural email validation.
 */
export function isValidEmail(email) {
    return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

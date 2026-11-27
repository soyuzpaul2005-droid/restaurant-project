import { isDBConnected } from "../config/db.js";
import { AppError } from "./errorMiddleware.js";

/**
 * Fails fast with 503 when MongoDB is disconnected instead of letting
 * Mongoose buffer operations until timeout.
 */
export function requireDB(req, res, next) {
    if (!isDBConnected()) {
        return next(
            new AppError(
                "Database connection is unavailable. Check MongoDB credentials and network status.",
                503
            )
        );
    }
    next();
}

/**
 * Operational error carrying an HTTP status code for centralized error handling.
 */
export class AppError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
    }
}

/**
 * Catch-all handler for unmatched API routes.
 */
export function notFound(req, res, next) {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

/**
 * Centralized Express error handler mapping common Mongoose, JWT, and JSON
 * parsing errors to consistent JSON responses.
 */
export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal server error";

    if (err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400)) {
        statusCode = 400;
        message = "Invalid JSON payload in request body.";
    } else if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path || "identifier"}: ${err.value}`;
    } else if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((issue) => issue.message)
            .join("; ");
    } else if (err.code === 11000) {
        statusCode = 409;
        const fields = Object.keys(err.keyValue || {}).join(", ");
        message = fields ? `Duplicate value for field(s): ${fields}` : "Duplicate record already exists.";
    } else if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid authentication token.";
    } else if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Authentication token has expired.";
    }

    const payload = {
        success: false,
        message
    };

    if (process.env.NODE_ENV === "development") {
        payload.stack = err.stack;
    }

    res.status(statusCode).json(payload);
}

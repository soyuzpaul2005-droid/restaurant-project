import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Admin from "../models/Admin.js";
import { AppError } from "./errorMiddleware.js";

function getJwtSecret() {
    if (process.env.JWT_SECRET) {
        return process.env.JWT_SECRET;
    }
    if (process.env.NODE_ENV === "test") {
        return "test-jwt-secret-for-kjf-suite";
    }
    throw new Error("JWT_SECRET environment variable is required.");
}

function extractBearerToken(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }
    const token = authHeader.slice(7).trim();
    return token || null;
}

/**
 * Signs a JWT carrying the user's id and role.
 */
export function signAuthToken(user) {
    return jwt.sign(
        {
            id: user._id.toString(),
            role: user.role,
            email: user.email,
            tokenVersion: user.tokenVersion || 0
        },
        getJwtSecret(),
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
}

/**
 * Requires a valid Bearer JWT and active user account.
 */
export async function protect(req, res, next) {
    const token = extractBearerToken(req);
    if (!token) {
        return next(new AppError("Authentication required. Provide a Bearer token.", 401));
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());

        let user = await User.findById(decoded.id).select("-password");
        if (!user && decoded.role === "admin") {
            const adminDoc = await Admin.findById(decoded.id).select("-password");
            if (adminDoc && (decoded.tokenVersion ?? 0) === (adminDoc.tokenVersion ?? 0)) {
                user = adminDoc;
            }
        }

        if (!user) {
            return next(new AppError("Authenticated user no longer exists.", 401));
        }
        if (user.isActive === false) {
            return next(new AppError("This account has been deactivated.", 403));
        }

        req.user = user;
        next();
    } catch (err) {
        return next(new AppError("Invalid or expired authentication token.", 401));
    }
}

/**
 * Dedicated Admin Route Guard (verifies live Admin / User record & tokenVersion)
 */
export async function protectAdmin(req, res, next) {
    const token = extractBearerToken(req);
    if (!token) {
        return next(new AppError("Admin authentication required. Provide a Bearer token.", 401));
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());
        if (decoded.role !== "admin") {
            return next(new AppError("Forbidden: admin access required.", 403));
        }

        let adminRecord = await Admin.findById(decoded.id).select("-password");
        if (adminRecord && (decoded.tokenVersion ?? 0) !== (adminRecord.tokenVersion ?? 0)) {
            return next(new AppError("Session invalidated after credential change. Please log in again.", 401));
        }

        if (!adminRecord) {
            const userAdmin = await User.findById(decoded.id).select("-password");
            if (userAdmin && userAdmin.role === "admin" && userAdmin.isActive !== false) {
                adminRecord = userAdmin;
            }
        }

        if (!adminRecord) {
            return next(new AppError("Admin account is no longer valid. Please sign in again.", 401));
        }

        req.user = {
            _id: adminRecord._id,
            id: adminRecord._id,
            role: "admin",
            email: adminRecord.email,
            username: adminRecord.username || "",
            name: adminRecord.name || "Restaurant Owner",
            isActive: true
        };
        next();
    } catch {
        return next(new AppError("Invalid or expired admin token.", 401));
    }
}

/**
 * Attaches req.user when a valid Bearer token is sent; proceeds anonymously otherwise.
 */
export async function optionalAuth(req, res, next) {
    const token = extractBearerToken(req);
    if (!token) {
        req.user = null;
        return next();
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());
        let user = await User.findById(decoded.id).select("-password");
        if (!user && decoded.role === "admin") {
            const adminDoc = await Admin.findById(decoded.id).select("-password");
            if (adminDoc && (decoded.tokenVersion ?? 0) === (adminDoc.tokenVersion ?? 0)) {
                user = adminDoc;
            }
        }
        req.user = user && user.isActive !== false ? user : null;
    } catch {
        req.user = null;
    }

    next();
}

/**
 * Restricts route access to users matching one of the allowed roles.
 */
export function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return next(new AppError("Authentication required.", 401));
        }
        if (!allowedRoles.includes(req.user.role)) {
            return next(new AppError("Forbidden: insufficient permissions.", 403));
        }
        next();
    };
}

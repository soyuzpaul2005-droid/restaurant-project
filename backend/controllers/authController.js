import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signAuthToken } from "../middleware/authMiddleware.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { isValidEmail } from "../utils/validators.js";

function sanitizeUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt
    };
}

/**
 * Registers a new customer account and issues a JWT.
 */
export async function registerUser(req, res) {
    const { name, email, password, phone = "" } = req.body || {};

    if (!name || String(name).trim().length < 2) {
        throw new AppError("Name must be at least 2 characters long.", 400);
    }
    if (!isValidEmail(email)) {
        throw new AppError("Provide a valid email address.", 400);
    }
    if (!password || String(password).length < 6) {
        throw new AppError("Password must be at least 6 characters long.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
        throw new AppError("An account with this email already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
        password: passwordHash,
        phone: String(phone).trim(),
        role: "customer"
    });

    const token = signAuthToken(user);

    res.status(201).json({
        success: true,
        token,
        user: sanitizeUser(user)
    });
}

/**
 * Authenticates an existing user and returns a JWT.
 */
export async function loginUser(req, res) {
    const { email, password } = req.body || {};

    if (!isValidEmail(email) || !password) {
        throw new AppError("Valid email and password are required.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user) {
        throw new AppError("Invalid email or password.", 401);
    }
    if (!user.isActive) {
        throw new AppError("This account has been deactivated.", 403);
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
        throw new AppError("Invalid email or password.", 401);
    }

    const token = signAuthToken(user);

    res.status(200).json({
        success: true,
        token,
        user: sanitizeUser(user)
    });
}

/**
 * Returns the authenticated user's profile.
 */
export async function getCurrentUser(req, res) {
    res.status(200).json({
        success: true,
        user: sanitizeUser(req.user)
    });
}

/**
 * Updates allowed profile fields (name, phone, or password) for the signed-in user.
 */
export async function updateCurrentUserProfile(req, res) {
    const { name, phone, currentPassword, newPassword } = req.body || {};

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
        throw new AppError("User account not found.", 404);
    }

    if (name !== undefined) {
        if (String(name).trim().length < 2) {
            throw new AppError("Name must be at least 2 characters long.", 400);
        }
        user.name = String(name).trim();
    }

    if (phone !== undefined) {
        user.phone = String(phone).trim();
    }

    if (newPassword !== undefined) {
        if (String(newPassword).length < 6) {
            throw new AppError("New password must be at least 6 characters long.", 400);
        }
        if (!currentPassword) {
            throw new AppError("Current password is required to change password.", 400);
        }
        const verified = await bcrypt.compare(String(currentPassword), user.password);
        if (!verified) {
            throw new AppError("Current password is incorrect.", 401);
        }
        user.password = await bcrypt.hash(String(newPassword), 10);
    }

    await user.save();

    res.status(200).json({
        success: true,
        user: sanitizeUser(user)
    });
}

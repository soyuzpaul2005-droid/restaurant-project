import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import User from "../models/User.js";

export function computeAdminEnvFingerprint(email, password) {
    return crypto
        .createHash("sha256")
        .update(`${String(email).toLowerCase().trim()}:${String(password)}`)
        .digest("hex");
}

/**
 * Synchronizes the primary admin account ONLY when explicit ADMIN_EMAIL and
 * ADMIN_PASSWORD environment variables are configured (never uses insecure defaults).
 */
export async function ensureDefaultAdmin() {
    try {
        const rawEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!rawEmail || !adminPassword) {
            return null;
        }

        const adminEmail = String(rawEmail).toLowerCase().trim();
        // Refuse known leaked/default credentials
        if (String(adminPassword).trim() === "admin123") {
            console.warn("Notice: Refusing insecure default ADMIN_PASSWORD from environment.");
            return null;
        }
        const adminUsername = adminEmail.split("@")[0] || "owner";
        const envFingerprint = computeAdminEnvFingerprint(adminEmail, adminPassword);

        // Clean up any legacy insecure default account when custom credentials are configured
        if (adminEmail !== "admin@restaurant.com") {
            await Admin.deleteMany({ email: "admin@restaurant.com" });
            await User.deleteMany({ email: "admin@restaurant.com", role: "admin" });
        }

        const existingPrimary = await Admin.findOne({ role: "admin" }).select("+envFingerprint");

        // Preserve DB/UI-changed credentials across cold starts unless env vars actually changed
        if (existingPrimary && existingPrimary.envFingerprint === envFingerprint) {
            return existingPrimary;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(String(adminPassword), salt);

        if (existingPrimary) {
            const oldEmail = existingPrimary.email;
            existingPrimary.email = adminEmail;
            existingPrimary.username = adminUsername;
            existingPrimary.password = hashedPassword;
            existingPrimary.envFingerprint = envFingerprint;
            existingPrimary.tokenVersion = (existingPrimary.tokenVersion || 0) + 1;
            await existingPrimary.save();

            if (oldEmail && oldEmail !== adminEmail) {
                await User.deleteMany({ email: oldEmail, role: "admin" });
            }
            await User.findOneAndUpdate(
                { email: adminEmail },
                {
                    $set: {
                        name: existingPrimary.name || "KJF Restaurant Owner",
                        email: adminEmail,
                        password: hashedPassword,
                        role: "admin",
                        isActive: true
                    }
                },
                { upsert: true, new: true }
            );
            console.log(`Admin credentials synced from environment (${adminEmail})`);
            return existingPrimary;
        }

        const created = await Admin.create({
            username: adminUsername,
            email: adminEmail,
            password: hashedPassword,
            name: "KJF Restaurant Owner",
            role: "admin",
            tokenVersion: 0,
            envFingerprint
        });

        await User.findOneAndUpdate(
            { email: adminEmail },
            {
                $set: {
                    name: "KJF Restaurant Owner",
                    email: adminEmail,
                    password: hashedPassword,
                    role: "admin",
                    isActive: true
                }
            },
            { upsert: true, new: true }
        );

        console.log(`Admin account initialized from environment (${adminEmail})`);
        return created;
    } catch (err) {
        console.warn("Notice: ensureDefaultAdmin skipped or encountered:", err.message);
        return null;
    }
}

export default ensureDefaultAdmin;

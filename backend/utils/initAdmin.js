import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import User from "../models/User.js";

/**
 * Ensures an admin account exists based on environment variables or defaults.
 */
export async function ensureDefaultAdmin() {
    try {
        const adminEmail = (process.env.ADMIN_EMAIL || "admin@restaurant.com").toLowerCase().trim();
        const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
        const adminUsername = adminEmail.split("@")[0] || "admin";

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email: adminEmail });
        const existingUserAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin && existingUserAdmin) {
            return existingAdmin;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminPassword, salt);

        if (!existingAdmin) {
            await Admin.create({
                username: adminUsername,
                email: adminEmail,
                password: hashedPassword,
                name: "KJF Restaurant Owner",
                role: "admin"
            });
            console.log(`Default Admin account initialized (${adminEmail})`);
        }

        if (!existingUserAdmin) {
            await User.create({
                name: "KJF Restaurant Owner",
                email: adminEmail,
                password: hashedPassword,
                role: "admin",
                isActive: true
            });
        }
    } catch (err) {
        console.warn("Notice: ensureDefaultAdmin skipped or encountered:", err.message);
    }
}

export default ensureDefaultAdmin;

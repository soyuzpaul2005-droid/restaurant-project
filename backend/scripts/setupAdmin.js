import crypto from "node:crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

import Admin from "../models/Admin.js";
import User from "../models/User.js";

async function setupAdmin() {
    const email = (process.argv[2] || process.env.ADMIN_EMAIL || "").toLowerCase().trim();
    const password = process.argv[3] || process.env.ADMIN_PASSWORD || "";
    const name = process.env.ADMIN_NAME || "KJF Restaurant Owner";

    if (!email || !password) {
        console.error("Usage: node scripts/setupAdmin.js <admin-email> <strong-password>");
        console.error("Or set ADMIN_EMAIL and ADMIN_PASSWORD in environment / backend/.env.");
        process.exit(1);
    }

    console.log(`Setting up Admin account for: ${email}`);

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI, {
        dbName: "restaurant_db",
        serverSelectionTimeoutMS: 5000
    });

    const hashedPassword = await bcrypt.hash(password, 10);
    const envFingerprint = crypto.createHash("sha256").update(`${email}:${password}`).digest("hex");

    // Remove legacy insecure defaults and previous stale admin records
    await Admin.deleteMany({ email: { $ne: email } });
    await User.deleteMany({ role: "admin", email: { $ne: email } });

    // Upsert into Admin collection
    await Admin.findOneAndUpdate(
        { email },
        {
            $set: {
                username: email.split("@")[0],
                email,
                password: hashedPassword,
                name,
                role: "admin",
                envFingerprint,
                updatedAt: new Date()
            },
            $inc: { tokenVersion: 1 }
        },
        { upsert: true, new: true }
    );

    // Also ensure User collection has matching admin account
    await User.findOneAndUpdate(
        { email },
        {
            $set: {
                name,
                email,
                password: hashedPassword,
                role: "admin",
                isActive: true
            }
        },
        { upsert: true, new: true }
    );

    console.log(`Admin account created / updated successfully in MongoDB Atlas!`);
    console.log(`Email: ${email}`);
    console.log(`Role: admin`);

    await mongoose.disconnect();
}

setupAdmin().catch(err => {
    console.error("Setup Admin failed:", err);
    process.exit(1);
});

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
    const email = (process.env.ADMIN_EMAIL || process.argv[2] || "admin@restaurant.com").toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || process.argv[3] || "admin123";
    const name = process.env.ADMIN_NAME || "Restaurant Owner";

    console.log(`Setting up Admin account for: ${email}`);

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI, {
        dbName: "restaurant_db",
        serverSelectionTimeoutMS: 5000
    });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Upsert into Admin collection
    const adminDoc = await Admin.findOneAndUpdate(
        { email },
        {
            $set: {
                username: email.split("@")[0],
                email,
                password: hashedPassword,
                role: "admin",
                updatedAt: new Date()
            }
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

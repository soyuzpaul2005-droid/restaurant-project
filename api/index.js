import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../backend/.env") });
dotenv.config();

import connectDB from "../backend/config/db.js";
import app from "../backend/app.js";

// Cache database connection across serverless invocations
let isConnected = false;

async function ensureDb() {
    if (!isConnected && process.env.MONGO_URI) {
        try {
            await connectDB();
            isConnected = true;
        } catch (err) {
            console.error("Vercel MongoDB connection error:", err.message);
        }
    }
}

export default async function handler(req, res) {
    await ensureDb();
    return app(req, res);
}

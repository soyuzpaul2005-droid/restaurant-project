import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config();

import connectDB from "./config/db.js";
import app from "./app.js";
import { ensureDefaultAdmin } from "./utils/initAdmin.js";

const startServer = async () => {
    try {
        await connectDB();
        await ensureDefaultAdmin();
    } catch (error) {
        console.warn("MongoDB connection warning:", error.message);
        console.warn("Server starting in degraded mode (database endpoints return 503 until connected).");
    }

    const PORT = process.env.PORT || 5001;
    app.listen(PORT, () => {
        console.log(`KJF backend server running on port ${PORT}`);
    });
};

startServer();

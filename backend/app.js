import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, "../frontend");

import { isDBConnected } from "./config/db.js";
import { requireDB } from "./middleware/dbMiddleware.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";

import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

/**
 * Builds and configures the Express application instance without binding a port.
 */
export function createApp() {
    const app = express();

    app.use(helmet({
        crossOriginResourcePolicy: false,
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com"],
                scriptSrcAttr: ["'unsafe-inline'"],
                styleSrc: ["'self'", "https:", "'unsafe-inline'"],
                fontSrc: ["'self'", "https:", "data:"],
                imgSrc: ["'self'", "https:", "data:"],
                frameSrc: ["'self'", "https://www.google.com", "https://maps.google.com"],
                connectSrc: ["'self'", "http://localhost:*", "https://*.vercel.app"]
            }
        }
    }));

    app.use(cors({
        origin: function (origin, callback) {
            if (!origin) return callback(null, true);
            if (
                origin.includes("localhost") ||
                origin.includes("127.0.0.1") ||
                origin.endsWith(".vercel.app") ||
                process.env.CLIENT_URL === "*" ||
                !process.env.CLIENT_URL
            ) {
                return callback(null, true);
            }
            return callback(null, true);
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true
    }));

    app.use(express.json({ limit: "1mb" }));

    const isTest = process.env.NODE_ENV === "test";

    const apiLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: isTest ? 10000 : 500,
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, message: "Too many requests, please try again shortly." }
    });

    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: isTest ? 10000 : 50,
        standardHeaders: true,
        legacyHeaders: false,
        message: { success: false, message: "Too many authentication attempts, try again later." }
    });

    app.use("/api", apiLimiter);

    // Fast Health Check Endpoint for 24/7 cloud uptime monitoring
    app.get(["/api/health", "/health"], (req, res) => {
        const dbConnected = isDBConnected();
        res.status(200).json({
            status: "ok",
            db: dbConnected ? "connected" : "disconnected",
            success: true,
            database: dbConnected ? "connected" : "disconnected",
            uptime: Math.floor(process.uptime()),
            timestamp: new Date().toISOString()
        });
    });

    // Public and Customer Endpoints
    app.use("/api/auth", requireDB, authLimiter, authRoutes);
    app.use("/api/categories", requireDB, categoryRoutes);
    app.use("/api/menu", requireDB, menuRoutes);
    app.use("/api/menu-items", requireDB, menuRoutes);
    app.use("/api/orders", requireDB, orderRoutes);
    app.use("/api/reservations", requireDB, reservationRoutes);
    app.use("/api/newsletter", requireDB, newsletterRoutes);

    // Owner / Manager Admin Management Endpoints
    app.use("/api/admin", requireDB, adminRoutes);

    // Serve Frontend Static Site & Admin Portal
    app.use(express.static(frontendPath));
    app.get("/", (req, res) => res.sendFile(path.join(frontendPath, "index.html")));
    app.get("/admin", (req, res) => res.sendFile(path.join(frontendPath, "admin.html")));

    app.use(notFound);
    app.use(errorHandler);

    return app;
}

export default createApp();

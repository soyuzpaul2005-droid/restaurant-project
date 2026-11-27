import mongoose from "mongoose";

/**
 * Serverless MongoDB Atlas Connection Manager with Global Connection Caching.
 * Prevents connection spikes on Vercel serverless cold starts and reuses warm connections 24/7.
 */
let cached = global.mongoose;
if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

export const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in environment configuration.");
    }

    // Reuse existing connection if ready
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (!cached.promise) {
        const opts = {
            dbName: "restaurant_db",
            bufferCommands: false,
            maxPoolSize: 10,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000
        };

        cached.promise = mongoose.connect(process.env.MONGO_URI, opts)
            .then((m) => {
                console.log("MongoDB Atlas connected successfully (cached singleton)!");
                return m;
            })
            .catch((err) => {
                cached.promise = null;
                console.error("MongoDB Atlas connection error:", err.message);
                throw err;
            });
    }

    try {
        cached.conn = await cached.promise;
    } catch (e) {
        cached.promise = null;
        throw e;
    }

    return cached.conn;
};

/**
 * Returns true when Mongoose holds an active primary connection.
 */
export const isDBConnected = () => mongoose.connection.readyState === 1;

export default connectDB;

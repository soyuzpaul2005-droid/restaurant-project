import mongoose from "mongoose";

/**
 * Connect to MongoDB Atlas using MONGO_URI and database name `restaurant_db`.
 * Uses a concise server selection timeout so startup never hangs indefinitely.
 */
const connectDB = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing in environment configuration.");
    }

    try {
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: "restaurant_db",
            serverSelectionTimeoutMS: 5000
        });
        console.log("MongoDB connected successfully!");
    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        throw error;
    }
};

/**
 * Returns true when Mongoose holds an active primary connection.
 */
export const isDBConnected = () => mongoose.connection.readyState === 1;

export default connectDB;

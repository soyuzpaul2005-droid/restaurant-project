import mongoose from "mongoose";
import { RESERVATION_STATUSES } from "../config/catalog.js";

const reservationSchema = new mongoose.Schema(
    {
        reservationCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        customerName: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
            maxlength: 80
        },
        customerEmail: {
            type: String,
            required: [true, "Email address is required"],
            lowercase: true,
            trim: true,
            maxlength: 254
        },
        customerPhone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            maxlength: 30
        },
        tableId: {
            type: String,
            required: [true, "Table selection is required"],
            uppercase: true,
            trim: true
        },
        tableName: {
            type: String,
            trim: true,
            default: ""
        },
        guests: {
            type: Number,
            required: [true, "Guest count is required"],
            min: [1, "At least 1 guest is required"],
            max: [20, "Maximum party size is 20 guests"]
        },
        date: {
            type: String,
            required: [true, "Reservation date is required"],
            match: [/^\d{4}-\d{2}-\d{2}$/, "Date must be formatted as YYYY-MM-DD"]
        },
        time: {
            type: String,
            required: [true, "Reservation time slot is required"],
            trim: true
        },
        specialRequests: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },
        status: {
            type: String,
            enum: RESERVATION_STATUSES,
            default: "confirmed"
        }
    },
    { timestamps: true }
);

reservationSchema.index({ tableId: 1, date: 1, time: 1, status: 1 });
reservationSchema.index({ user: 1, date: -1 });

const Reservation = mongoose.models.Reservation || mongoose.model("Reservation", reservationSchema);
export default Reservation;

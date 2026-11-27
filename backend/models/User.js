import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 80
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },
        // Store a bcrypt hash here, never the plain-text password.
        password: {
            type: String,
            required: [true, "Password hash is required"],
            select: false
        },
        role: {
            type: String,
            enum: ["customer", "admin"],
            default: "customer"
        },
        phone: {
            type: String,
            trim: true,
            maxlength: 30,
            default: ""
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;

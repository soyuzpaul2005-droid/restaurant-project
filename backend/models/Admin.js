import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            trim: true,
            sparse: true
        },
        email: {
            type: String,
            required: [true, "Admin email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },
        password: {
            type: String,
            required: [true, "Password hash is required"],
            select: false
        },
        name: {
            type: String,
            default: "Restaurant Manager",
            trim: true
        },
        role: {
            type: String,
            default: "admin"
        },
        tokenVersion: {
            type: Number,
            default: 0
        },
        envFingerprint: {
            type: String,
            select: false
        }
    },
    { timestamps: true }
);

adminSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

const Admin = mongoose.models.Admin || mongoose.model("Admin", adminSchema);
export default Admin;

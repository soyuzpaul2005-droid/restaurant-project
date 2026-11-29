import mongoose from "mongoose";

const newsletterSubscriberSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, "Email address is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"]
        },
        source: {
            type: String,
            trim: true,
            default: "navbar-popup"
        },
        isActive: {
            type: Boolean,
            default: true
        },
        subscribedAt: {
            type: Date,
            default: Date.now
        }
    },
    { timestamps: true }
);

const NewsletterSubscriber =
    mongoose.models.NewsletterSubscriber ||
    mongoose.model("NewsletterSubscriber", newsletterSubscriberSchema);

export default NewsletterSubscriber;

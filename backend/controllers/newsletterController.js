import NewsletterSubscriber from "../models/NewsletterSubscriber.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { isValidEmail } from "../utils/validators.js";

/**
 * Subscribes a customer email to Kathi Junction Barasat newsletter & roll alerts.
 */
export async function subscribeNewsletter(req, res) {
    const rawEmail = String(req.body?.email || "").trim().toLowerCase();
    if (!isValidEmail(rawEmail) || rawEmail.length > 254) {
        throw new AppError("Please enter a valid email address.", 400);
    }

    const source = String(req.body?.source || "navbar-popup").trim().slice(0, 60) || "navbar-popup";

    try {
        const existing = await NewsletterSubscriber.findOne({ email: rawEmail });
        if (existing) {
            if (!existing.isActive) {
                existing.isActive = true;
                existing.source = source;
                await existing.save();
                return res.status(200).json({
                    success: true,
                    alreadySubscribed: false,
                    message: "Welcome back! Subscribed for Kathi Junction Barasat specials."
                });
            }
            return res.status(200).json({
                success: true,
                alreadySubscribed: true,
                message: "You're already on the list for Kathi Junction Barasat specials!"
            });
        }

        const subscriber = await NewsletterSubscriber.create({
            email: rawEmail,
            source,
            isActive: true
        });

        return res.status(201).json({
            success: true,
            alreadySubscribed: false,
            message: "Subscribed! Look out for fresh Barasat deals & specials.",
            subscriber: {
                id: subscriber._id,
                email: subscriber.email
            }
        });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(200).json({
                success: true,
                alreadySubscribed: true,
                message: "You're already on the list for Kathi Junction Barasat specials!"
            });
        }
        throw error;
    }
}

/**
 * Lists newsletter subscribers for authorized admin managers.
 */
export async function listSubscribers(req, res) {
    const subscribers = await NewsletterSubscriber.find({ isActive: true })
        .sort({ createdAt: -1 })
        .select("email source subscribedAt createdAt")
        .lean();

    res.status(200).json({
        success: true,
        count: subscribers.length,
        subscribers
    });
}

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { isValidEmail, isValidObjectId } from "../utils/validators.js";
import { ensureDefaultAdmin } from "../utils/initAdmin.js";

function getJwtSecret() {
    if (process.env.JWT_SECRET) {
        return process.env.JWT_SECRET;
    }
    if (process.env.NODE_ENV === "test") {
        return "test-jwt-secret-for-kjf-suite";
    }
    throw new Error("JWT_SECRET environment variable is required.");
}

function signAdminJwt(adminRecord) {
    return jwt.sign(
        {
            id: adminRecord._id.toString(),
            role: "admin",
            email: adminRecord.email,
            tokenVersion: adminRecord.tokenVersion || 0
        },
        getJwtSecret(),
        { expiresIn: "7d" }
    );
}

/**
 * Admin Login: Verifies hashed credentials in MongoDB and signs a JWT.
 * POST /api/admin/login
 */
export async function adminLogin(req, res) {
    const { email, username, password } = req.body || {};
    const identifier = String(email || username || "").trim().toLowerCase();

    if (!identifier || !password) {
        throw new AppError("Email/username and password are required.", 400);
    }

    // Ensure environment-configured admin is synced if no admin exists yet (no hardcoded defaults)
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
        await ensureDefaultAdmin();
    }

    let adminRecord = null;
    let isMatch = false;

    const adm = await Admin.findOne({
        $or: [{ email: identifier }, { username: identifier }]
    }).select("+password");

    if (adm && adm.password) {
        isMatch = await bcrypt.compare(String(password), adm.password);
        if (isMatch) adminRecord = adm;
    }

    if (!isMatch) {
        const userAdmin = await User.findOne({ email: identifier, role: "admin" }).select("+password");
        if (userAdmin && userAdmin.isActive !== false && userAdmin.password) {
            isMatch = await bcrypt.compare(String(password), userAdmin.password);
            if (isMatch) adminRecord = userAdmin;
        }
    }

    if (!isMatch || !adminRecord) {
        throw new AppError("Invalid admin credentials.", 401);
    }

    const token = signAdminJwt(adminRecord);

    res.status(200).json({
        success: true,
        token,
        admin: {
            id: adminRecord._id,
            email: adminRecord.email,
            username: adminRecord.username || "",
            name: adminRecord.name || "Restaurant Owner",
            role: "admin"
        },
        message: "Admin authentication successful"
    });
}

/**
 * Update Admin Credentials (ID / Email / Username / Password):
 * PUT /api/admin/credentials
 */
export async function updateAdminCredentials(req, res) {
    const { currentPassword, newEmail, newUsername, newPassword } = req.body || {};

    if (!currentPassword) {
        throw new AppError("Current password is required to update admin credentials.", 400);
    }

    let adminRecord = await Admin.findById(req.user.id).select("+password");
    let userRecord = null;

    if (!adminRecord) {
        adminRecord = await Admin.findOne({ email: req.user.email }).select("+password");
    }
    if (!adminRecord) {
        userRecord = await User.findById(req.user.id).select("+password");
    }

    const authSource = adminRecord || userRecord;
    if (!authSource || !authSource.password) {
        throw new AppError("Admin account record not found.", 404);
    }

    const verified = await bcrypt.compare(String(currentPassword), authSource.password);
    if (!verified) {
        throw new AppError("Current password is incorrect.", 401);
    }

    const updatesRequested = newEmail !== undefined || newUsername !== undefined || (newPassword && String(newPassword).length > 0);
    if (!updatesRequested) {
        throw new AppError("Provide a new email, username, or password to update.", 400);
    }

    const oldEmail = authSource.email;
    const resolvedEmail = newEmail !== undefined && String(newEmail).trim() !== ""
        ? String(newEmail).trim().toLowerCase()
        : oldEmail;

    if (!isValidEmail(resolvedEmail)) {
        throw new AppError("Provide a valid email address.", 400);
    }

    if (newUsername !== undefined && String(newUsername).trim() !== "" && String(newUsername).trim().length < 3) {
        throw new AppError("Username must be at least 3 characters long.", 400);
    }

    if (newPassword !== undefined && String(newPassword) !== "" && String(newPassword).length < 6) {
        throw new AppError("New password must be at least 6 characters long.", 400);
    }

    if (resolvedEmail !== oldEmail) {
        const collision = await User.findOne({ email: resolvedEmail, role: { $ne: "admin" } }).lean();
        if (collision) {
            throw new AppError("That email is already used by a customer account. Use a dedicated admin email.", 409);
        }
    }

    const hashedPassword = newPassword && String(newPassword) !== ""
        ? await bcrypt.hash(String(newPassword), 10)
        : authSource.password;

    const resolvedUsername = newUsername !== undefined && String(newUsername).trim() !== ""
        ? String(newUsername).trim().toLowerCase()
        : (adminRecord?.username || resolvedEmail.split("@")[0]);

    if (adminRecord) {
        adminRecord.email = resolvedEmail;
        adminRecord.username = resolvedUsername;
        adminRecord.password = hashedPassword;
        adminRecord.tokenVersion = (adminRecord.tokenVersion || 0) + 1;
        await adminRecord.save();
    } else {
        adminRecord = await Admin.create({
            username: resolvedUsername,
            email: resolvedEmail,
            password: hashedPassword,
            name: authSource.name || "KJF Restaurant Owner",
            role: "admin",
            tokenVersion: 1
        });
    }

    if (oldEmail && oldEmail !== resolvedEmail) {
        await User.deleteMany({ email: oldEmail, role: "admin" });
    }
    await User.findOneAndUpdate(
        { email: resolvedEmail },
        {
            $set: {
                name: adminRecord.name || "KJF Restaurant Owner",
                email: resolvedEmail,
                password: hashedPassword,
                role: "admin",
                isActive: true
            }
        },
        { upsert: true, new: true }
    );

    const freshToken = signAdminJwt(adminRecord);

    res.status(200).json({
        success: true,
        token: freshToken,
        admin: {
            id: adminRecord._id,
            email: adminRecord.email,
            username: adminRecord.username,
            name: adminRecord.name || "Restaurant Owner",
            role: "admin"
        },
        message: "Admin ID & password updated successfully!"
    });
}

/**
 * Admin Orders Dashboard: returns all orders sorted newest first with daily stats.
 * GET /api/admin/orders
 */
export async function getAdminOrders(req, res) {
    const orders = await Order.find()
        .sort({ createdAt: -1 })
        .lean();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    let todayRevenue = 0;
    let todayOrdersCount = 0;
    let activeOrdersCount = 0;

    const activeStatuses = new Set(["Pending", "Preparing", "Out for Delivery", "pending", "preparing", "confirmed", "ready"]);

    for (const ord of orders) {
        const ordDate = new Date(ord.createdAt);
        const isToday = ordDate >= todayStart;
        const total = ord.totalAmount || ord.total || 0;
        const status = ord.status || "Pending";

        if (isToday) {
            todayOrdersCount++;
            if (status !== "Cancelled" && status !== "cancelled") {
                todayRevenue += total;
            }
        }

        if (activeStatuses.has(status)) {
            activeOrdersCount++;
        }
    }

    res.status(200).json({
        success: true,
        count: orders.length,
        stats: {
            todayOrders: todayOrdersCount,
            todayRevenue,
            activeOrders: activeOrdersCount,
            totalOrders: orders.length
        },
        orders
    });
}

/**
 * Admin Update Order Status:
 * PATCH /api/admin/orders/:id/status
 */
export async function updateAdminOrderStatus(req, res) {
    const { status } = req.body || {};
    if (!status) {
        throw new AppError("Status is required.", 400);
    }

    const orderId = req.params.id;
    const query = isValidObjectId(orderId)
        ? { _id: orderId }
        : { $or: [{ orderNumber: orderId }, { orderCode: orderId }] };

    const order = await Order.findOne(query);
    if (!order) {
        throw new AppError("Order not found.", 404);
    }

    order.status = status;
    if (status === "Delivered" || status === "completed") {
        order.paymentStatus = "paid";
    }

    await order.save();

    res.status(200).json({
        success: true,
        order,
        message: `Order ${order.orderNumber || order.orderCode} status updated to ${status}`
    });
}

/**
 * Admin Add New Dish:
 * POST /api/admin/menu
 */
export async function addAdminMenuItem(req, res) {
    const {
        name,
        categoryName = "KJF Special Rolls",
        price,
        description = "",
        imageUrl = "",
        isVegetarian = false,
        isChefSpecial = false,
        calories = "",
        spiceLevel = "Medium Spiced",
        pairing = "Kulhad Masala Chai",
        isAvailable = true
    } = req.body || {};

    if (!name || !String(name).trim()) {
        throw new AppError("Dish name is required.", 400);
    }
    if (price === undefined || isNaN(Number(price)) || Number(price) < 0) {
        throw new AppError("Valid price is required.", 400);
    }

    // Try finding or linking Category
    let categoryRef = null;
    try {
        const cat = await Category.findOne({ name: categoryName.trim() });
        if (cat) categoryRef = cat._id;
    } catch (_) {}

    const customId = `dish-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`;

    const newItem = await MenuItem.create({
        id: customId,
        name: String(name).trim(),
        categoryName: String(categoryName).trim(),
        category: categoryRef,
        price: Number(price),
        description: String(description).trim(),
        imageUrl: String(imageUrl).trim(),
        isVegetarian: Boolean(isVegetarian),
        isChefSpecial: Boolean(isChefSpecial),
        calories: String(calories).trim(),
        spiceLevel: String(spiceLevel).trim(),
        pairing: String(pairing).trim(),
        isAvailable: Boolean(isAvailable)
    });

    res.status(201).json({
        success: true,
        item: newItem,
        message: `Dish "${newItem.name}" added successfully.`
    });
}

/**
 * Admin Update Dish Details or Availability:
 * PUT /api/admin/menu/:id
 */
export async function updateAdminMenuItem(req, res) {
    const itemId = req.params.id;
    let item = null;

    if (isValidObjectId(itemId)) {
        item = await MenuItem.findById(itemId);
    }
    if (!item) {
        item = await MenuItem.findOne({ id: itemId });
    }
    if (!item) {
        throw new AppError("Menu item not found.", 404);
    }

    const {
        name,
        categoryName,
        price,
        description,
        imageUrl,
        isVegetarian,
        isChefSpecial,
        calories,
        spiceLevel,
        pairing,
        isAvailable
    } = req.body || {};

    if (name !== undefined) item.name = String(name).trim();
    if (categoryName !== undefined) item.categoryName = String(categoryName).trim();
    if (price !== undefined && !isNaN(Number(price))) item.price = Number(price);
    if (description !== undefined) item.description = String(description).trim();
    if (imageUrl !== undefined) item.imageUrl = String(imageUrl).trim();
    if (isVegetarian !== undefined) item.isVegetarian = Boolean(isVegetarian);
    if (isChefSpecial !== undefined) item.isChefSpecial = Boolean(isChefSpecial);
    if (calories !== undefined) item.calories = String(calories).trim();
    if (spiceLevel !== undefined) item.spiceLevel = String(spiceLevel).trim();
    if (pairing !== undefined) item.pairing = String(pairing).trim();
    if (isAvailable !== undefined) item.isAvailable = Boolean(isAvailable);

    await item.save();

    res.status(200).json({
        success: true,
        item,
        message: `Dish "${item.name}" updated successfully.`
    });
}

/**
 * Admin Delete Dish:
 * DELETE /api/admin/menu/:id
 */
export async function deleteAdminMenuItem(req, res) {
    const itemId = req.params.id;
    let deleted = null;

    if (isValidObjectId(itemId)) {
        deleted = await MenuItem.findByIdAndDelete(itemId);
    }
    if (!deleted) {
        deleted = await MenuItem.findOneAndDelete({ id: itemId });
    }
    if (!deleted) {
        throw new AppError("Menu item not found.", 404);
    }

    res.status(200).json({
        success: true,
        message: `Dish "${deleted.name}" deleted successfully.`
    });
}

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { isValidObjectId } from "../utils/validators.js";

function getJwtSecret() {
    return process.env.JWT_SECRET || "6169636252c39b052e899ed44579f32879bc8ca157ad208876026b7384167d68";
}

/**
 * Admin Login: Verifies credentials and signs a JWT.
 * POST /api/admin/login
 */
export async function adminLogin(req, res) {
    const { email, username, password } = req.body || {};
    const identifier = String(email || username || "").trim().toLowerCase();

    if (!identifier || !password) {
        throw new AppError("Email/username and password are required.", 400);
    }

    // Check environment default credentials first for fast-path / offline mode
    const envAdminEmail = (process.env.ADMIN_EMAIL || "admin@restaurant.com").toLowerCase().trim();
    const envAdminPassword = process.env.ADMIN_PASSWORD || "admin123";

    let adminRecord = null;
    let isMatch = false;

    if ((identifier === envAdminEmail || identifier === "admin") && password === envAdminPassword) {
        isMatch = true;
        adminRecord = {
            _id: "default-admin-id",
            email: envAdminEmail,
            name: "Restaurant Owner",
            role: "admin"
        };
    }

    if (!isMatch) {
        try {
            const userAdmin = await User.findOne({ email: identifier }).select("+password");
            if (userAdmin && userAdmin.role === "admin") {
                isMatch = await bcrypt.compare(password, userAdmin.password);
                if (isMatch) adminRecord = userAdmin;
            }
        } catch (_) {}
    }

    if (!isMatch) {
        try {
            const adm = await Admin.findOne({
                $or: [{ email: identifier }, { username: identifier }]
            }).select("+password");
            if (adm) {
                isMatch = await bcrypt.compare(password, adm.password);
                if (isMatch) adminRecord = adm;
            }
        } catch (_) {}
    }

    if (!isMatch || !adminRecord) {
        throw new AppError("Invalid admin credentials.", 401);
    }

    const token = jwt.sign(
        { id: adminRecord._id ? adminRecord._id.toString() : "default-admin-id", role: "admin", email: adminRecord.email },
        getJwtSecret(),
        { expiresIn: "7d" }
    );

    res.status(200).json({
        success: true,
        token,
        admin: {
            id: adminRecord._id,
            email: adminRecord.email,
            name: adminRecord.name || "Restaurant Owner",
            role: "admin"
        },
        message: "Admin authentication successful"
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

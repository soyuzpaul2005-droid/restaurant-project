import bcrypt from "bcryptjs";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import {
    ADDONS_CATALOG,
    ORDER_ETA_MAP,
    ORDER_STATUSES,
    ORDER_STATUS_TRANSITIONS,
    calculateOrderPricing
} from "../config/catalog.js";
import { AppError } from "../middleware/errorMiddleware.js";
import {
    escapeRegex,
    generateTrackingCode,
    isValidEmail,
    isValidObjectId
} from "../utils/validators.js";

const MENU_NAME_ALIASES = {
    "chef special kebab (6 pcs)": "Chef Special (6 PCS)",
    "chef special (6 pcs)": "Chef Special Kebab (6 PCS)",
    "chicken seekh": "Chicken Seekh Kebab",
    "chicken seekh kebab": "Chicken Seekh",
    "mutton seekh": "Mutton Seekh Kebab",
    "mutton seekh kebab": "Mutton Seekh"
};

/**
 * Resolves a requested item against the database using its ObjectId, custom id string, or exact item name.
 */
async function resolveMenuItem(rawItem) {
    if (rawItem.menuItemId) {
        const byCustomId = await MenuItem.findOne({ id: String(rawItem.menuItemId).trim() }).lean();
        if (byCustomId) return byCustomId;
        if (isValidObjectId(String(rawItem.menuItemId))) {
            const byObjId = await MenuItem.findById(rawItem.menuItemId).lean();
            if (byObjId) return byObjId;
        }
    }

    if (rawItem.menuItem && isValidObjectId(String(rawItem.menuItem))) {
        const byId = await MenuItem.findById(rawItem.menuItem).lean();
        if (byId) return byId;
    }

    if (rawItem.name && String(rawItem.name).trim()) {
        const rawName = String(rawItem.name).trim();
        const pattern = new RegExp(`^${escapeRegex(rawName)}$`, "i");
        const byName = await MenuItem.findOne({ name: pattern }).lean();
        if (byName) return byName;

        const alias = MENU_NAME_ALIASES[rawName.toLowerCase()];
        if (alias) {
            const aliasPattern = new RegExp(`^${escapeRegex(alias)}$`, "i");
            const byAlias = await MenuItem.findOne({ name: aliasPattern }).lean();
            if (byAlias) return byAlias;
        }
    }

    return null;
}

/**
 * Validates and computes authoritative add-on pricing from ADDONS_CATALOG.
 */
function resolveAddons(rawAddons = []) {
    if (!Array.isArray(rawAddons)) {
        return { validatedIds: [], addonsTotal: 0 };
    }

    const validatedIds = [];
    let addonsTotal = 0;

    for (const addonId of rawAddons) {
        const entry = ADDONS_CATALOG[addonId];
        if (entry) {
            validatedIds.push(entry.id);
            addonsTotal += entry.price;
        }
    }

    return { validatedIds, addonsTotal };
}

/**
 * Links order to the logged-in user or creates/reuses a guest customer record.
 */
async function resolveOrderCustomer(reqUser, { customerName, customerEmail, customerPhone }) {
    if (reqUser) {
        return {
            userId: reqUser._id,
            name: customerName || reqUser.name,
            phone: customerPhone || reqUser.phone || ""
        };
    }

    const name = String(customerName || "Customer").trim();
    const phone = String(customerPhone || "").trim();

    const normalizedEmail = isValidEmail(customerEmail)
        ? customerEmail.trim().toLowerCase()
        : `guest-${Date.now()}@kjf-guest.local`;

    let guestUser = await User.findOne({ email: normalizedEmail });
    if (!guestUser) {
        const guestPasswordHash = await bcrypt.hash(`guest-${Date.now()}-${Math.random()}`, 8);
        guestUser = await User.create({
            name,
            email: normalizedEmail,
            password: guestPasswordHash,
            phone,
            role: "customer"
        });
    }

    return {
        userId: guestUser._id,
        name,
        phone
    };
}

/**
 * Creates a new order with server-computed pricing and item availability checks.
 * Supports: POST /api/orders
 */
export async function createOrder(req, res) {
    const {
        customerName = "",
        customerEmail = "",
        customerPhone = "",
        deliveryAddress = "",
        orderType = "Delivery",
        paymentMethod = "COD",
        notes = "",
        items
    } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
        throw new AppError("An order must include at least one menu item.", 400);
    }

    const isDelivery = String(orderType).toLowerCase() !== "pickup";
    if (isDelivery && !String(deliveryAddress).trim()) {
        throw new AppError("Delivery address is required for delivery orders.", 400);
    }
    if (!String(customerName).trim()) {
        throw new AppError("Customer name is required.", 400);
    }

    const normalizedItems = [];
    let subtotal = 0;

    for (const rawItem of items) {
        const quantity = Number(rawItem?.quantity ?? 1);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
            throw new AppError("Each item quantity must be an integer between 1 and 100.", 400);
        }

        const dbItem = await resolveMenuItem(rawItem || {});
        if (!dbItem) {
            throw new AppError(
                `Menu item not found: ${rawItem?.name || rawItem?.menuItemId || rawItem?.menuItem || "unknown"}`,
                400
            );
        }
        if (!dbItem.isAvailable) {
            throw new AppError(`${dbItem.name} is currently out of stock.`, 409);
        }

        const { validatedIds, addonsTotal } = resolveAddons(rawItem.addons);
        const unitPrice = dbItem.price + addonsTotal;

        subtotal += unitPrice * quantity;
        normalizedItems.push({
            menuItemId: dbItem.id || String(dbItem._id),
            menuItem: dbItem._id,
            name: dbItem.name,
            price: unitPrice,
            unitPrice,
            quantity,
            addons: validatedIds,
            customNotes: String(rawItem.customNotes || "").trim()
        });
    }

    const pricing = calculateOrderPricing(subtotal, orderType);
    const customer = await resolveOrderCustomer(req.user, {
        customerName,
        customerEmail,
        customerPhone
    });

    // Auto-generate readable tracking and order code starting with KJF- / ORD-
    const orderCode = generateTrackingCode("KJF");
    const orderNumber = req.body?.orderNumber || orderCode;

    const newOrder = await Order.create({
        orderNumber,
        orderCode,
        user: customer.userId,
        customerName: customer.name,
        customerPhone: customer.phone,
        orderType: isDelivery ? "Delivery" : "Pickup",
        items: normalizedItems,
        subtotal: pricing.subtotal,
        tax: pricing.tax,
        deliveryFee: pricing.deliveryFee,
        totalAmount: pricing.total,
        total: pricing.total,
        paymentMethod: paymentMethod === "Online" || paymentMethod === "upi" ? "Online" : "COD",
        paymentStatus: "pending",
        deliveryAddress: String(deliveryAddress).trim(),
        notes: String(notes).trim(),
        status: req.body?.status || (req.body?.orderType ? "Pending" : "pending")
    });

    res.status(201).json({
        success: true,
        orderNumber: newOrder.orderNumber,
        orderId: newOrder._id,
        orderCode: newOrder.orderCode,
        status: newOrder.status,
        estimatedTime: ORDER_ETA_MAP[newOrder.status] || "25 min",
        totalAmount: newOrder.totalAmount,
        total: newOrder.total,
        pricing,
        order: newOrder,
        message: "Order placed successfully!"
    });
}

/**
 * Public live order status lookup by orderNumber (e.g. ORD-1001), orderCode, or Mongo ID.
 * Supports: GET /api/orders/:orderNumber
 */
export async function trackOrder(req, res) {
    const identifier = String(req.params.orderNumber || req.params.identifier || "").trim();
    if (!identifier) {
        throw new AppError("Order number or tracking code is required.", 400);
    }

    const upper = identifier.toUpperCase();
    let query = isValidObjectId(identifier)
        ? { _id: identifier }
        : { orderCode: upper };

    let order = await Order.findOne(query)
        .populate("items.menuItem", "imageUrl categoryName")
        .lean();

    if (!order && !isValidObjectId(identifier)) {
        order = await Order.findOne({ orderNumber: upper })
            .populate("items.menuItem", "imageUrl categoryName")
            .lean();
    }

    if (!order) {
        throw new AppError(`No order found for "${identifier}".`, 404);
    }

    res.status(200).json({
        success: true,
        orderNumber: order.orderNumber || order.orderCode,
        status: order.status,
        estimatedTime: ORDER_ETA_MAP[order.status] || "15 min",
        order: {
            ...order,
            orderNumber: order.orderNumber || order.orderCode,
            totalAmount: order.totalAmount || order.total,
            estimatedTime: ORDER_ETA_MAP[order.status] || "15 min"
        }
    });
}

/**
 * Returns orders belonging to the authenticated customer.
 */
export async function listMyOrders(req, res) {
    const orders = await Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .lean();

    res.status(200).json({
        success: true,
        count: orders.length,
        orders
    });
}

/**
 * Lists all orders for the kitchen POS queue (admin only).
 */
export async function listAllOrders(req, res) {
    const { status, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (status && status !== "all") {
        filter.status = status;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

    const [orders, totalCount] = await Promise.all([
        Order.find(filter)
            .populate("user", "name email phone")
            .sort({ createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .lean(),
        Order.countDocuments(filter)
    ]);

    res.status(200).json({
        success: true,
        count: orders.length,
        totalCount,
        page: pageNum,
        orders
    });
}

/**
 * Advances or transitions an order status following the kitchen state machine (admin only).
 */
export async function updateOrderStatus(req, res) {
    const { status } = req.body || {};
    if (!status) {
        throw new AppError("Status is required.", 400);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
        throw new AppError("Order not found.", 404);
    }

    if (order.status === status) {
        return res.status(200).json({
            success: true,
            orderNumber: order.orderNumber || order.orderCode,
            status: order.status,
            order,
            estimatedTime: ORDER_ETA_MAP[order.status] || "15 min"
        });
    }

    const allowedNext = ORDER_STATUS_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(status)) {
        throw new AppError(
            `Cannot transition order from "${order.status}" to "${status}". Allowed: ${allowedNext.join(", ") || "none"}.`,
            409
        );
    }

    order.status = status;
    if (
        (status === "completed" || status === "Delivered") &&
        (order.paymentMethod === "COD" || order.paymentMethod === "cod" || order.paymentMethod === "cash")
    ) {
        order.paymentStatus = "paid";
    }

    await order.save();

    res.status(200).json({
        success: true,
        orderNumber: order.orderNumber || order.orderCode,
        status: order.status,
        order,
        estimatedTime: ORDER_ETA_MAP[order.status] || "Delivered"
    });
}

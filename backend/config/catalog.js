/**
 * Authoritative Kathi Junction (KJF) domain rules, pricing helpers,
 * order state transitions, and dining-room table metadata.
 */

export const ORDER_STATUSES = [
    "pending",
    "confirmed",
    "preparing",
    "ready",
    "completed",
    "cancelled",
    "Pending",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
];

export const ORDER_STATUS_TRANSITIONS = {
    pending: ["confirmed", "preparing", "cancelled", "Preparing", "Cancelled"],
    confirmed: ["preparing", "ready", "cancelled", "Preparing", "Out for Delivery", "Cancelled"],
    preparing: ["ready", "cancelled", "Out for Delivery", "Cancelled"],
    ready: ["completed", "cancelled", "Delivered", "Cancelled"],
    completed: [],
    cancelled: [],
    Pending: ["Preparing", "Out for Delivery", "Cancelled", "preparing"],
    Preparing: ["Out for Delivery", "Delivered", "Cancelled", "ready", "completed"],
    "Out for Delivery": ["Delivered", "Cancelled", "completed"],
    Delivered: [],
    Cancelled: []
};

export const ORDER_ETA_MAP = {
    pending: "25 min",
    confirmed: "20 min",
    preparing: "15 min",
    ready: "8 min",
    completed: "Delivered",
    cancelled: "Cancelled",
    Pending: "25 min",
    Preparing: "15 min",
    "Out for Delivery": "10 min",
    Delivered: "Delivered",
    Cancelled: "Cancelled"
};

export const RESERVATION_STATUSES = [
    "pending",
    "confirmed",
    "seated",
    "completed",
    "cancelled"
];

export const ADDONS_CATALOG = {
    egg: { id: "egg", name: "Add Double Egg on Paratha", price: 20 },
    cheese: { id: "cheese", name: "Add Melted Cheddar Cheese", price: 25 },
    wrap: { id: "wrap", name: "Upgrade to Soft Rumali Roti", price: 10 },
    chutney: { id: "chutney", name: "Extra Spiced Mint Chutney & Onions", price: 10 },
    chai: { id: "chai", name: "Pair with Kulhad Masala Chai", price: 10 }
};

export const RESTAURANT_TABLES = [
    { id: "T1", name: "Window Booth 01", capacity: 2, zone: "Window View" },
    { id: "T2", name: "Family Table 02", capacity: 4, zone: "Main Dining" },
    { id: "T3", name: "Large Group 03", capacity: 6, zone: "AC Lounge" },
    { id: "T4", name: "Live Tawa Counter 04", capacity: 2, zone: "Live Roll View" },
    { id: "T5", name: "Center Corner 05", capacity: 4, zone: "Main Hall" },
    { id: "T6", name: "Party Booth 06", capacity: 8, zone: "Private Booth" }
];

export const GST_RATE = 0.05;
export const FREE_DELIVERY_THRESHOLD = 299;
export const DELIVERY_FEE = 35;

/**
 * Computes authoritative GST, delivery fee, and grand total from a validated subtotal.
 */
export function calculateOrderPricing(subtotal, orderType = "Delivery") {
    const cleanSubtotal = Math.max(0, Math.round(subtotal));
    const tax = Math.round(cleanSubtotal * GST_RATE);
    const isPickup = String(orderType).toLowerCase() === "pickup";
    const deliveryFee = isPickup || cleanSubtotal === 0 || cleanSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
    const total = cleanSubtotal + tax + deliveryFee;

    return {
        subtotal: cleanSubtotal,
        tax,
        deliveryFee,
        total
    };
}

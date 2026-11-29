import { after, beforeEach, describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-for-kjf-suite";
delete process.env.ADMIN_EMAIL;
delete process.env.ADMIN_PASSWORD;

import { createApp } from "../app.js";
import { calculateOrderPricing } from "../config/catalog.js";
import Admin from "../models/Admin.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import Order from "../models/Order.js";
import Reservation from "../models/Reservation.js";
import NewsletterSubscriber from "../models/NewsletterSubscriber.js";

function makeLeanable(docOrArray) {
    return {
        select() { return this; },
        populate() { return this; },
        sort() { return this; },
        skip() { return this; },
        limit() { return this; },
        lean() { return Promise.resolve(docOrArray); },
        then(resolve, reject) {
            return Promise.resolve(docOrArray).then(resolve, reject);
        }
    };
}

describe("KJF Backend Unit & API Integration Suite", () => {
    let server;
    let baseUrl;
    const originalReadyStateDescriptor = Object.getOwnPropertyDescriptor(
        mongoose.connection,
        "readyState"
    );
    let mockReadyState = 0;

    const users = [];
    const admins = [];
    const categories = [
        {
            _id: new mongoose.Types.ObjectId(),
            name: "KJF Special Rolls",
            description: "Rolls",
            isActive: true
        },
        {
            _id: new mongoose.Types.ObjectId(),
            name: "Momos & Fries",
            description: "Sides",
            isActive: true
        }
    ];
    const menuItems = [
        {
            _id: new mongoose.Types.ObjectId(),
            name: "Butter Chicken Roll",
            description: "Juicy butter chicken",
            price: 99,
            category: categories[0],
            isAvailable: true,
            isVegetarian: false,
            isChefSpecial: true
        },
        {
            _id: new mongoose.Types.ObjectId(),
            name: "Veg Momo (6 PCS)",
            description: "Steamed veg momos",
            price: 70,
            category: categories[1],
            isAvailable: true,
            isVegetarian: true,
            isChefSpecial: false
        },
        {
            _id: new mongoose.Types.ObjectId(),
            name: "Sold Out Roll",
            description: "Out of stock item",
            price: 150,
            category: categories[0],
            isAvailable: false,
            isVegetarian: false,
            isChefSpecial: false
        }
    ];
    const orders = [];
    const reservations = [];
    const subscribers = [];

    function wrapDoc(data, collection) {
        return Object.assign(data, {
            async save() {
                const idx = collection.findIndex((d) => String(d._id) === String(this._id));
                if (idx >= 0) collection[idx] = this;
                return this;
            },
            async populate() {
                return this;
            },
            async deleteOne() {
                const idx = collection.findIndex((d) => String(d._id) === String(this._id));
                if (idx >= 0) collection.splice(idx, 1);
            }
        });
    }

    beforeEach(() => {
        mock.restoreAll();
        users.length = 0;
        admins.length = 0;
        orders.length = 0;
        reservations.length = 0;
        subscribers.length = 0;
        mockReadyState = 1;

        Object.defineProperty(mongoose.connection, "readyState", {
            configurable: true,
            get: () => mockReadyState
        });

        mock.method(NewsletterSubscriber, "findOne", (query = {}) => {
            const match = subscribers.find((s) => s.email === query.email) || null;
            return makeLeanable(match ? wrapDoc(match, subscribers) : null);
        });
        mock.method(NewsletterSubscriber, "create", async (doc) => {
            const created = wrapDoc({
                _id: new mongoose.Types.ObjectId(),
                createdAt: new Date(),
                subscribedAt: new Date(),
                ...doc
            }, subscribers);
            subscribers.push(created);
            return created;
        });
        mock.method(NewsletterSubscriber, "find", (query = {}) => {
            const res = subscribers.filter((s) =>
                query.isActive === undefined ? true : s.isActive === query.isActive
            );
            return makeLeanable(res);
        });

        mock.method(User, "findOne", (query = {}) => {
            const match = users.find((u) => {
                if (query.email && u.email !== query.email) return false;
                if (query.role && typeof query.role === "string" && u.role !== query.role) return false;
                if (query.role?.$ne && u.role === query.role.$ne) return false;
                return true;
            }) || null;
            return makeLeanable(match);
        });
        mock.method(User, "findById", (id) => {
            const match = users.find((u) => String(u._id) === String(id)) || null;
            return makeLeanable(match);
        });
        mock.method(User, "create", async (doc) => {
            const created = wrapDoc({
                _id: new mongoose.Types.ObjectId(),
                isActive: true,
                role: "customer",
                createdAt: new Date(),
                ...doc
            }, users);
            users.push(created);
            return created;
        });
        mock.method(User, "findOneAndUpdate", async (query = {}, update = {}) => {
            const data = update.$set || update;
            let match = users.find((u) => u.email === query.email);
            if (!match) {
                match = wrapDoc({ _id: new mongoose.Types.ObjectId(), ...data }, users);
                users.push(match);
            } else {
                Object.assign(match, data);
            }
            return match;
        });
        mock.method(User, "deleteMany", async (query = {}) => {
            for (let i = users.length - 1; i >= 0; i--) {
                const u = users[i];
                if ((!query.email || u.email === query.email) && (!query.role || u.role === query.role)) {
                    users.splice(i, 1);
                }
            }
        });

        mock.method(Admin, "findOne", (query = {}) => {
            const match = admins.find((a) => {
                if (Array.isArray(query.$or)) {
                    return query.$or.some((cond) =>
                        (cond.email && a.email === cond.email) || (cond.username && a.username === cond.username)
                    );
                }
                if (query.email && a.email !== query.email) return false;
                if (query.role && a.role !== query.role) return false;
                return true;
            }) || null;
            return makeLeanable(match ? wrapDoc(match, admins) : null);
        });
        mock.method(Admin, "findById", (id) => {
            const match = admins.find((a) => String(a._id) === String(id)) || null;
            return makeLeanable(match ? wrapDoc(match, admins) : null);
        });
        mock.method(Admin, "create", async (doc) => {
            const created = wrapDoc({
                _id: new mongoose.Types.ObjectId(),
                tokenVersion: 0,
                role: "admin",
                ...doc
            }, admins);
            admins.push(created);
            return created;
        });
        mock.method(Admin, "deleteMany", async () => {
            admins.length = 0;
        });

        mock.method(Category, "find", (filter = {}) => {
            const res = categories.filter((c) =>
                filter.isActive === undefined ? true : c.isActive === filter.isActive
            );
            return makeLeanable(res);
        });
        mock.method(Category, "findOne", (filter = {}) => {
            const match = categories.find((c) =>
                filter.name instanceof RegExp ? filter.name.test(c.name) : c.name === filter.name
            ) || null;
            return makeLeanable(match);
        });
        mock.method(Category, "findById", (id) => {
            const match = categories.find((c) => String(c._id) === String(id)) || null;
            return makeLeanable(match);
        });
        mock.method(Category, "create", async (doc) => {
            const created = wrapDoc({ _id: new mongoose.Types.ObjectId(), ...doc }, categories);
            categories.push(created);
            return created;
        });

        mock.method(MenuItem, "find", (filter = {}) => {
            const res = menuItems.filter((item) => {
                if (filter.isAvailable !== undefined && item.isAvailable !== filter.isAvailable) return false;
                if (filter.isVegetarian !== undefined && item.isVegetarian !== filter.isVegetarian) return false;
                if (filter.category && String(item.category._id || item.category) !== String(filter.category)) {
                    return false;
                }
                return true;
            });
            return makeLeanable(res);
        });
        mock.method(MenuItem, "findOne", (filter = {}) => {
            const match = menuItems.find((item) =>
                filter.name instanceof RegExp ? filter.name.test(item.name) : item.name === filter.name
            ) || null;
            return makeLeanable(match);
        });
        mock.method(MenuItem, "findById", (id) => {
            const match = menuItems.find((item) => String(item._id) === String(id)) || null;
            return makeLeanable(match ? wrapDoc(match, menuItems) : null);
        });
        mock.method(MenuItem, "create", async (doc) => {
            const created = wrapDoc({ _id: new mongoose.Types.ObjectId(), ...doc }, menuItems);
            menuItems.push(created);
            return created;
        });
        mock.method(MenuItem, "findByIdAndUpdate", (id, updates) => {
            const idx = menuItems.findIndex((item) => String(item._id) === String(id));
            if (idx === -1) return makeLeanable(null);
            Object.assign(menuItems[idx], updates);
            return makeLeanable(menuItems[idx]);
        });
        mock.method(MenuItem, "findByIdAndDelete", (id) => {
            const idx = menuItems.findIndex((item) => String(item._id) === String(id));
            if (idx === -1) return makeLeanable(null);
            const [removed] = menuItems.splice(idx, 1);
            return makeLeanable(removed);
        });
        mock.method(MenuItem, "countDocuments", async (filter = {}) =>
            menuItems.filter((item) =>
                !filter.category || String(item.category._id || item.category) === String(filter.category)
            ).length
        );
        mock.method(Category, "findByIdAndUpdate", (id, updates) => {
            const idx = categories.findIndex((c) => String(c._id) === String(id));
            if (idx === -1) return makeLeanable(null);
            Object.assign(categories[idx], updates);
            return makeLeanable(categories[idx]);
        });

        mock.method(Order, "create", async (doc) => {
            const created = wrapDoc({
                _id: new mongoose.Types.ObjectId(),
                createdAt: new Date(),
                updatedAt: new Date(),
                ...doc
            }, orders);
            orders.push(created);
            return created;
        });
        mock.method(Order, "findOne", (query) => {
            const match = orders.find((o) =>
                query._id ? String(o._id) === String(query._id) : o.orderCode === query.orderCode
            ) || null;
            return makeLeanable(match);
        });
        mock.method(Order, "findById", (id) => {
            const match = orders.find((o) => String(o._id) === String(id)) || null;
            return makeLeanable(match);
        });
        mock.method(Order, "find", (filter = {}) => {
            const res = orders.filter((o) =>
                (!filter.user || String(o.user) === String(filter.user)) &&
                (!filter.status || o.status === filter.status)
            );
            return makeLeanable(res);
        });
        mock.method(Order, "countDocuments", async (filter = {}) =>
            orders.filter((o) => !filter.status || o.status === filter.status).length
        );

        mock.method(Reservation, "find", (filter = {}) => {
            const res = reservations.filter((r) => {
                if (filter.date && r.date !== filter.date) return false;
                if (filter.time && r.time !== filter.time) return false;
                if (filter.user && String(r.user) !== String(filter.user)) return false;
                if (filter.status?.$in && !filter.status.$in.includes(r.status)) return false;
                return true;
            });
            return makeLeanable(res);
        });
        mock.method(Reservation, "findOne", (filter = {}) => {
            const match = reservations.find((r) =>
                r.tableId === filter.tableId &&
                r.date === filter.date &&
                r.time === filter.time &&
                (!filter.status?.$in || filter.status.$in.includes(r.status))
            ) || null;
            return makeLeanable(match);
        });
        mock.method(Reservation, "findById", (id) => {
            const match = reservations.find((r) => String(r._id) === String(id)) || null;
            return makeLeanable(match);
        });
        mock.method(Reservation, "create", async (doc) => {
            const created = wrapDoc({
                _id: new mongoose.Types.ObjectId(),
                createdAt: new Date(),
                ...doc
            }, reservations);
            reservations.push(created);
            return created;
        });
    });

    after(async () => {
        mock.restoreAll();
        if (originalReadyStateDescriptor) {
            Object.defineProperty(mongoose.connection, "readyState", originalReadyStateDescriptor);
        }
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
    });

    async function ensureServer() {
        if (server) return;
        const app = createApp();
        await new Promise((resolve) => {
            server = app.listen(0, () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    }

    it("computes GST and free delivery threshold accurately", () => {
        assert.deepEqual(calculateOrderPricing(99), {
            subtotal: 99,
            tax: 5,
            deliveryFee: 35,
            total: 139
        });
        assert.deepEqual(calculateOrderPricing(300), {
            subtotal: 300,
            tax: 15,
            deliveryFee: 0,
            total: 315
        });
    });

    it("returns accurate /api/health and 503 fail-fast when DB is disconnected", async () => {
        await ensureServer();
        mockReadyState = 0;

        const healthRes = await fetch(`${baseUrl}/api/health`);
        assert.equal(healthRes.status, 200);
        const healthBody = await healthRes.json();
        assert.equal(healthBody.database, "disconnected");

        const dbRes = await fetch(`${baseUrl}/api/menu-items`);
        assert.equal(dbRes.status, 503);
        const dbBody = await dbRes.json();
        assert.equal(dbBody.success, false);
    });

    it("supports registration (without role escalation), login, and /api/auth/me", async () => {
        await ensureServer();

        const regRes = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Rohan Sen",
                email: "rohan@kjf.in",
                password: "password123",
                role: "admin"
            })
        });
        assert.equal(regRes.status, 201);
        const regBody = await regRes.json();
        assert.equal(regBody.user.role, "customer");
        assert.ok(regBody.token);

        const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Rohan",
                email: "rohan@kjf.in",
                password: "password123"
            })
        });
        assert.equal(dupRes.status, 409);

        const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "rohan@kjf.in", password: "wrong" })
        });
        assert.equal(badLogin.status, 401);

        const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "rohan@kjf.in", password: "password123" })
        });
        assert.equal(goodLogin.status, 200);

        const meRes = await fetch(`${baseUrl}/api/auth/me`, {
            headers: { Authorization: `Bearer ${regBody.token}` }
        });
        assert.equal(meRes.status, 200);
        const meBody = await meRes.json();
        assert.equal(meBody.user.email, "rohan@kjf.in");
    });

    it("enforces admin RBAC on categories and menu availability", async () => {
        await ensureServer();

        const regRes = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Customer",
                email: "cust@kjf.in",
                password: "password123"
            })
        });
        const { token: custToken } = await regRes.json();

        const forbiddenRes = await fetch(`${baseUrl}/api/categories`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({ name: "Desserts" })
        });
        assert.equal(forbiddenRes.status, 403);

        // Promote to admin in store and verify allowed
        users[0].role = "admin";
        const allowedRes = await fetch(`${baseUrl}/api/categories`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({ name: "Combos" })
        });
        assert.equal(allowedRes.status, 201);

        const vegRes = await fetch(`${baseUrl}/api/menu-items?vegOnly=true`);
        const vegBody = await vegRes.json();
        assert.equal(vegRes.status, 200);
        assert.equal(vegBody.count, 1);
        assert.equal(vegBody.items[0].name, "Veg Momo (6 PCS)");
    });

    it("computes authoritative server-side prices, blocks sold-out items, and enforces order state transitions", async () => {
        await ensureServer();

        const spoofedRes = await fetch(`${baseUrl}/api/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerName: "Aarav",
                customerEmail: "aarav@kjf.in",
                customerPhone: "9876543210",
                deliveryAddress: "Flat 302, Royal Residency",
                paymentMethod: "cod",
                items: [
                    {
                        menuItem: "roll-1",
                        name: "Butter Chicken Roll",
                        unitPrice: 1,
                        quantity: 2,
                        addons: ["egg", "cheese"]
                    }
                ],
                total: 2
            })
        });
        assert.equal(spoofedRes.status, 201);
        const orderBody = await spoofedRes.json();
        // (99 + 20 + 25) * 2 = 288 -> 5% GST = 14 -> delivery (<299) = 35 -> total = 337
        assert.equal(orderBody.pricing.subtotal, 288);
        assert.equal(orderBody.pricing.tax, 14);
        assert.equal(orderBody.pricing.deliveryFee, 35);
        assert.equal(orderBody.pricing.total, 337);
        assert.ok(orderBody.orderCode.startsWith("KJF-"));

        const trackRes = await fetch(`${baseUrl}/api/orders/track/${orderBody.orderCode}`);
        assert.equal(trackRes.status, 200);
        const trackBody = await trackRes.json();
        assert.equal(trackBody.order.status, "pending");

        const outOfStockRes = await fetch(`${baseUrl}/api/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerName: "Aarav",
                deliveryAddress: "Flat 302",
                items: [{ name: "Sold Out Roll", quantity: 1 }]
            })
        });
        assert.equal(outOfStockRes.status, 409);

        // Create admin user for kitchen status updates
        const adminReg = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Chef Admin",
                email: "chef@kjf.in",
                password: "password123"
            })
        });
        const { token: adminToken } = await adminReg.json();
        users.find((u) => u.email === "chef@kjf.in").role = "admin";

        // Illegal jump pending -> completed directly
        const badJump = await fetch(`${baseUrl}/api/orders/${orderBody.orderId}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({ status: "completed" })
        });
        assert.equal(badJump.status, 409);

        for (const nextStatus of ["preparing", "ready", "completed"]) {
            const stepRes = await fetch(`${baseUrl}/api/orders/${orderBody.orderId}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${adminToken}`
                },
                body: JSON.stringify({ status: nextStatus })
            });
            assert.equal(stepRes.status, 200);
        }
        assert.equal(orders[0].paymentStatus, "paid");
    });

    it("prevents table double-booking and capacity overflows on reservations", async () => {
        await ensureServer();
        const futureDate = "2099-12-31";

        const overCapacity = await fetch(`${baseUrl}/api/reservations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerName: "Pooja Patel",
                customerEmail: "pooja@kjf.in",
                customerPhone: "9876543210",
                tableId: "T1",
                guests: 6,
                date: futureDate,
                time: "19:30"
            })
        });
        assert.equal(overCapacity.status, 400);

        const okBooking = await fetch(`${baseUrl}/api/reservations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerName: "Pooja Patel",
                customerEmail: "pooja@kjf.in",
                customerPhone: "9876543210",
                tableId: "T1",
                guests: 2,
                date: futureDate,
                time: "19:30"
            })
        });
        assert.equal(okBooking.status, 201);

        const doubleBooking = await fetch(`${baseUrl}/api/reservations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerName: "Another Diner",
                customerEmail: "other@kjf.in",
                customerPhone: "9111111111",
                tableId: "T1",
                guests: 2,
                date: futureDate,
                time: "19:30"
            })
        });
        assert.equal(doubleBooking.status, 409);

        const availRes = await fetch(
            `${baseUrl}/api/reservations/availability?date=${futureDate}&time=19:30`
        );
        assert.equal(availRes.status, 200);
        const availBody = await availRes.json();
        const t1 = availBody.tables.find((t) => t.id === "T1");
        const t2 = availBody.tables.find((t) => t.id === "T2");
        assert.equal(t1.isAvailable, false);
        assert.equal(t2.isAvailable, true);
    });

    it("supports profile updates, menu availability toggles, and owner vs admin reservation permissions", async () => {
        await ensureServer();

        const regRes = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Ankit Mishra",
                email: "ankit@kjf.in",
                password: "password123"
            })
        });
        const { token: custToken } = await regRes.json();

        const patchMe = await fetch(`${baseUrl}/api/auth/me`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({ name: "Ankit K. Mishra", phone: "+91 99999 00000" })
        });
        assert.equal(patchMe.status, 200);
        const patchMeBody = await patchMe.json();
        assert.equal(patchMeBody.user.name, "Ankit K. Mishra");

        const myBook = await fetch(`${baseUrl}/api/reservations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({
                customerName: "Ankit",
                customerEmail: "ankit@kjf.in",
                customerPhone: "9999900000",
                tableId: "T2",
                guests: 4,
                date: "2099-12-31",
                time: "21:00"
            })
        });
        assert.equal(myBook.status, 201);
        const { reservation } = await myBook.json();

        // Customer cannot seat their own reservation (admin-only action)
        const seatAttempt = await fetch(`${baseUrl}/api/reservations/${reservation._id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({ status: "seated" })
        });
        assert.equal(seatAttempt.status, 403);

        // Customer CAN cancel their own reservation
        const cancelAttempt = await fetch(`${baseUrl}/api/reservations/${reservation._id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({ status: "cancelled" })
        });
        assert.equal(cancelAttempt.status, 200);

        // Admin creates and toggles availability on a menu item
        users[0].role = "admin";
        const newDish = await fetch(`${baseUrl}/api/menu-items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({
                name: "Malai Kebab (6 PCS)",
                description: "Creamy tender kebab",
                price: 230,
                categoryName: "KJF Special Rolls"
            })
        });
        assert.equal(newDish.status, 201);
        const { item } = await newDish.json();

        const toggleRes = await fetch(`${baseUrl}/api/menu-items/${item._id}/availability`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${custToken}`
            },
            body: JSON.stringify({ isAvailable: false })
        });
        assert.equal(toggleRes.status, 200);
        const toggleBody = await toggleRes.json();
        assert.equal(toggleBody.item.isAvailable, false);
    });

    it("returns structured 404 and 400 responses on invalid routes or JSON", async () => {
        await ensureServer();

        const notFoundRes = await fetch(`${baseUrl}/api/non-existent`);
        assert.equal(notFoundRes.status, 404);
        const nfBody = await notFoundRes.json();
        assert.equal(nfBody.success, false);

        const badJsonRes = await fetch(`${baseUrl}/api/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{not-valid-json"
        });
        assert.equal(badJsonRes.status, 400);
    });

    it("verifies admin auth lockdown, credential rotation, order management, and dish CRUD", async () => {
        await ensureServer();

        // 0. Legacy/default hardcoded admin credentials must be rejected with 401
        const rejectedRes = await fetch(`${baseUrl}/api/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "admin@restaurant.com",
                password: "admin123"
            })
        });
        assert.equal(rejectedRes.status, 401);

        // Seed hashed admin account in mock Admin store
        const initialPassword = "StrongTestPassword#2026";
        const initialHash = await bcrypt.hash(initialPassword, 10);
        await Admin.create({
            email: "owner@kjftest.local",
            username: "kjfowner",
            password: initialHash,
            name: "KJF Owner",
            role: "admin",
            tokenVersion: 0
        });

        // 1. Public Menu API (GET /api/menu)
        const menuRes = await fetch(`${baseUrl}/api/menu`);
        assert.equal(menuRes.status, 200);
        const menuData = await menuRes.json();
        assert.equal(menuData.success, true);
        assert.ok(Array.isArray(menuData.items));

        // 2. Admin Authentication (POST /api/admin/login)
        const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "owner@kjftest.local",
                password: initialPassword
            })
        });
        assert.equal(loginRes.status, 200);
        const loginData = await loginRes.json();
        assert.equal(loginData.success, true);
        assert.ok(loginData.token);
        const adminToken = loginData.token;

        // 3. Admin Orders Dashboard (GET /api/admin/orders)
        const ordersRes = await fetch(`${baseUrl}/api/admin/orders`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(ordersRes.status, 200);
        const ordersData = await ordersRes.json();
        assert.equal(ordersData.success, true);
        assert.ok(ordersData.stats);
        assert.ok(typeof ordersData.stats.todayOrders === "number");
        assert.ok(typeof ordersData.stats.todayRevenue === "number");

        // 4. Admin Menu Add (POST /api/admin/menu)
        const addRes = await fetch(`${baseUrl}/api/admin/menu`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: "Chef Special Paneer Roll",
                categoryName: "KJF Special Rolls",
                price: 130,
                description: "Secret marinated paneer cubes roasted over charcoal",
                isVegetarian: true,
                isChefSpecial: true,
                isAvailable: true
            })
        });
        assert.equal(addRes.status, 201);
        const addData = await addRes.json();
        assert.equal(addData.success, true);
        assert.equal(addData.item.name, "Chef Special Paneer Roll");
        const newId = addData.item._id;

        // 5. Admin Menu Update / Toggle Stock (PUT /api/admin/menu/:id)
        const updateRes = await fetch(`${baseUrl}/api/admin/menu/${newId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                isAvailable: false,
                price: 140
            })
        });
        assert.equal(updateRes.status, 200);
        const updateData = await updateRes.json();
        assert.equal(updateData.item.isAvailable, false);
        assert.equal(updateData.item.price, 140);

        // 6. Admin Menu Delete (DELETE /api/admin/menu/:id)
        const deleteRes = await fetch(`${baseUrl}/api/admin/menu/${newId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(deleteRes.status, 200);
        const deleteData = await deleteRes.json();
        assert.equal(deleteData.success, true);

        // 7. Admin Credentials Update (PUT /api/admin/credentials) invalidates old token & old password
        const rotatedPassword = "NewOwnerSecret#2026";
        const credRes = await fetch(`${baseUrl}/api/admin/credentials`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                currentPassword: initialPassword,
                newEmail: "newowner@kjftest.local",
                newUsername: "soyuz_boss",
                newPassword: rotatedPassword
            })
        });
        assert.equal(credRes.status, 200);
        const credData = await credRes.json();
        assert.equal(credData.admin.email, "newowner@kjftest.local");
        assert.ok(credData.token);

        // Old token must fail immediately
        const staleTokenRes = await fetch(`${baseUrl}/api/admin/orders`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        assert.equal(staleTokenRes.status, 401);

        // Old password must fail immediately
        const oldPassLoginRes = await fetch(`${baseUrl}/api/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "newowner@kjftest.local", password: initialPassword })
        });
        assert.equal(oldPassLoginRes.status, 401);

        // New credentials succeed
        const newPassLoginRes = await fetch(`${baseUrl}/api/admin/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "soyuz_boss", password: rotatedPassword })
        });
        assert.equal(newPassLoginRes.status, 200);
    });

    it("validates, stores, and deduplicates newsletter subscribers while protecting subscriber list", async () => {
        const badRes = await fetch(`${baseUrl}/api/newsletter`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "not-an-email" })
        });
        assert.equal(badRes.status, 400);

        const subRes = await fetch(`${baseUrl}/api/newsletter`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: " Foodie@Example.com ", source: "navbar-popup" })
        });
        assert.equal(subRes.status, 201);
        const subData = await subRes.json();
        assert.equal(subData.success, true);
        assert.equal(subData.alreadySubscribed, false);
        assert.equal(subData.subscriber.email, "foodie@example.com");

        const dupRes = await fetch(`${baseUrl}/api/newsletter`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "foodie@example.com" })
        });
        assert.equal(dupRes.status, 200);
        const dupData = await dupRes.json();
        assert.equal(dupData.success, true);
        assert.equal(dupData.alreadySubscribed, true);

        const unauthList = await fetch(`${baseUrl}/api/newsletter`);
        assert.equal(unauthList.status, 401);
    });
});

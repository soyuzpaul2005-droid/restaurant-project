import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import { AppError } from "../middleware/errorMiddleware.js";
import { escapeRegex, isValidObjectId } from "../utils/validators.js";

const SORT_OPTIONS = {
    featured: { isChefSpecial: -1, name: 1 },
    "price-low": { price: 1, name: 1 },
    "price-high": { price: -1, name: 1 },
    name: { name: 1 }
};

/**
 * Fetches menu items with optional filtering by category, dietary flag, search text, and sort order.
 */
export async function listMenuItems(req, res) {
    const {
        category,
        search,
        vegOnly,
        protein,
        chefSpecial,
        sort = "featured",
        includeUnavailable
    } = req.query;

    const filter = {};
    if (includeUnavailable === "false") {
        filter.isAvailable = true;
    }

    if (vegOnly === "true" || protein === "veg") {
        filter.isVegetarian = true;
    } else if (protein === "mutton" || protein === "chicken") {
        const proteinPattern = new RegExp(escapeRegex(protein), "i");
        filter.$and = [
            ...(filter.$and || []),
            {
                $or: [
                    { proteinType: protein },
                    { name: proteinPattern },
                    { description: proteinPattern }
                ]
            }
        ];
    }
    if (chefSpecial === "true") {
        filter.isChefSpecial = true;
    }

    if (category && category !== "all") {
        if (isValidObjectId(category)) {
            filter.category = category;
        } else {
            const matchedCategory = await Category.findOne({
                name: new RegExp(`^${escapeRegex(category.trim())}$`, "i")
            }).select("_id").lean();

            if (!matchedCategory) {
                return res.status(200).json({
                    success: true,
                    count: 0,
                    items: []
                });
            }
            filter.category = matchedCategory._id;
        }
    }

    if (search && String(search).trim()) {
        const pattern = new RegExp(escapeRegex(String(search).trim()), "i");
        filter.$or = [{ name: pattern }, { description: pattern }];
    }

    const sortSpec = SORT_OPTIONS[sort] || SORT_OPTIONS.featured;

    const items = await MenuItem.find(filter)
        .populate("category", "name description")
        .sort(sortSpec)
        .lean();

    res.status(200).json({
        success: true,
        count: items.length,
        items
    });
}

/**
 * Fetches a single menu item by ID.
 */
export async function getMenuItemById(req, res) {
    const item = await MenuItem.findById(req.params.id)
        .populate("category", "name description")
        .lean();

    if (!item) {
        throw new AppError("Menu item not found.", 404);
    }

    res.status(200).json({
        success: true,
        item
    });
}

function sanitizeImageUrl(url) {
    if (!url || typeof url !== "string") return url;
    const trimmed = url.trim();
    if (trimmed.includes("unsplash.com/photos/")) {
        if (trimmed.includes("HPDhFrGisGQ") || trimmed.includes("rolled-crepes")) {
            return "https://images.unsplash.com/photo-1771268494481-cc301a1b7505?auto=format&fit=crop&w=800&q=80";
        }
        return "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80";
    }
    if (trimmed.includes("drive.google.com")) {
        return "https://images.unsplash.com/photo-1771268494481-cc301a1b7505?auto=format&fit=crop&w=800&q=80";
    }
    return trimmed;
}

/**
 * Creates a new menu item (admin only).
 */
export async function createMenuItem(req, res) {
    const {
        name,
        description,
        price,
        category,
        categoryName,
        imageUrl = "",
        isAvailable = true,
        isVegetarian = false,
        isChefSpecial = false,
        calories = "",
        spiceLevel = "Medium Spiced",
        pairing = "Kulhad Masala Chai"
    } = req.body || {};

    let categoryId = category;
    if (!categoryId && categoryName) {
        const matched = await Category.findOne({
            name: new RegExp(`^${escapeRegex(String(categoryName).trim())}$`, "i")
        }).select("_id");
        if (matched) {
            categoryId = matched._id;
        }
    }

    if (!categoryId) {
        throw new AppError("A valid category ID or existing categoryName is required.", 400);
    }

    const categoryDoc = await Category.findById(categoryId).lean();
    if (!categoryDoc) {
        throw new AppError("Referenced category does not exist.", 404);
    }

    const created = await MenuItem.create({
        name,
        description,
        price,
        category: categoryDoc._id,
        imageUrl: sanitizeImageUrl(imageUrl),
        isAvailable,
        isVegetarian,
        isChefSpecial,
        calories,
        spiceLevel,
        pairing
    });

    const populated = await created.populate("category", "name description");

    res.status(201).json({
        success: true,
        item: populated
    });
}

/**
 * Updates an existing menu item (admin only).
 */
export async function updateMenuItem(req, res) {
    const updates = { ...(req.body || {}) };
    delete updates._id;
    if (updates.imageUrl) {
        updates.imageUrl = sanitizeImageUrl(updates.imageUrl);
    }

    if (updates.category !== undefined) {
        const categoryDoc = await Category.findById(updates.category).lean();
        if (!categoryDoc) {
            throw new AppError("Referenced category does not exist.", 404);
        }
    }

    const item = await MenuItem.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true
    }).populate("category", "name description");

    if (!item) {
        throw new AppError("Menu item not found.", 404);
    }

    res.status(200).json({
        success: true,
        item
    });
}

/**
 * Toggles or sets item availability for quick kitchen out-of-stock control (admin only).
 */
export async function updateMenuItemAvailability(req, res) {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
        throw new AppError("Menu item not found.", 404);
    }

    if (req.body && typeof req.body.isAvailable === "boolean") {
        item.isAvailable = req.body.isAvailable;
    } else {
        item.isAvailable = !item.isAvailable;
    }

    await item.save();

    res.status(200).json({
        success: true,
        item
    });
}

/**
 * Deletes a menu item (admin only).
 */
export async function deleteMenuItem(req, res) {
    const deleted = await MenuItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
        throw new AppError("Menu item not found.", 404);
    }

    res.status(200).json({
        success: true,
        message: "Menu item deleted."
    });
}

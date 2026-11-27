import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import { AppError } from "../middleware/errorMiddleware.js";

/**
 * Lists categories (active only by default; admins may pass ?includeInactive=true).
 */
export async function listCategories(req, res) {
    const includeInactive = req.query.includeInactive === "true" && req.user?.role === "admin";
    const filter = includeInactive ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ name: 1 }).lean();

    res.status(200).json({
        success: true,
        count: categories.length,
        categories
    });
}

/**
 * Creates a new menu category (admin only).
 */
export async function createCategory(req, res) {
    const { name, description = "", isActive = true } = req.body || {};
    if (!name || !String(name).trim()) {
        throw new AppError("Category name is required.", 400);
    }

    const category = await Category.create({
        name: String(name).trim(),
        description: String(description).trim(),
        isActive: Boolean(isActive)
    });

    res.status(201).json({
        success: true,
        category
    });
}

/**
 * Updates an existing category (admin only).
 */
export async function updateCategory(req, res) {
    const { id } = req.params;
    const { name, description, isActive } = req.body || {};

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (isActive !== undefined) updates.isActive = Boolean(isActive);

    const category = await Category.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true
    });

    if (!category) {
        throw new AppError("Category not found.", 404);
    }

    res.status(200).json({
        success: true,
        category
    });
}

/**
 * Deletes a category if unused, or marks it inactive if menu items still reference it.
 */
export async function deleteCategory(req, res) {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) {
        throw new AppError("Category not found.", 404);
    }

    const linkedItems = await MenuItem.countDocuments({ category: id });
    if (linkedItems > 0) {
        category.isActive = false;
        await category.save();
        return res.status(200).json({
            success: true,
            archived: true,
            message: `Category has ${linkedItems} menu item(s); marked inactive instead of deleting.`,
            category
        });
    }

    await category.deleteOne();
    res.status(200).json({
        success: true,
        archived: false,
        message: "Category deleted."
    });
}

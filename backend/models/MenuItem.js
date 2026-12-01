import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            trim: true,
            index: true
        },
        name: {
            type: String,
            required: [true, "Menu item name is required"],
            trim: true,
            maxlength: 120
        },
        categoryName: {
            type: String,
            trim: true,
            default: "KJF Special Rolls"
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category"
        },
        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 1000
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"]
        },
        imageUrl: {
            type: String,
            trim: true,
            default: ""
        },
        isAvailable: {
            type: Boolean,
            default: true
        },
        isVegetarian: {
            type: Boolean,
            default: false
        },
        isChefSpecial: {
            type: Boolean,
            default: false
        },
        calories: {
            type: String,
            trim: true,
            default: ""
        },
        spiceLevel: {
            type: String,
            trim: true,
            default: "Medium Spiced"
        },
        pairing: {
            type: String,
            trim: true,
            default: "Kulhad Masala Chai"
        },
        subsection: {
            type: String,
            trim: true,
            default: ""
        },
        proteinType: {
            type: String,
            trim: true,
            default: ""
        },
        priceConfirmed: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

menuItemSchema.index({ categoryName: 1, isAvailable: 1 });
menuItemSchema.index({ category: 1, isAvailable: 1 });
menuItemSchema.index({ name: 1 });

const MenuItem = mongoose.models.MenuItem || mongoose.model("MenuItem", menuItemSchema);
export default MenuItem;

import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
    {
        menuItemId: {
            type: String,
            default: ""
        },
        menuItem: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MenuItem"
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        unitPrice: {
            type: Number,
            min: 0
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            max: 100,
            default: 1
        },
        addons: {
            type: [String],
            default: []
        },
        customNotes: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        }
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            index: true
        },
        orderCode: {
            type: String,
            uppercase: true,
            trim: true,
            index: true
        },
        customerName: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
            maxlength: 80
        },
        customerPhone: {
            type: String,
            required: [true, "Customer phone is required"],
            trim: true,
            maxlength: 30
        },
        deliveryAddress: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },
        orderType: {
            type: String,
            enum: ["Delivery", "Pickup", "Dine-in"],
            default: "Delivery"
        },
        items: {
            type: [orderItemSchema],
            required: true,
            validate: {
                validator: (items) => Array.isArray(items) && items.length > 0,
                message: "An order must contain at least one item"
            }
        },
        subtotal: {
            type: Number,
            min: 0,
            default: 0
        },
        tax: {
            type: Number,
            min: 0,
            default: 0
        },
        deliveryFee: {
            type: Number,
            min: 0,
            default: 0
        },
        totalAmount: {
            type: Number,
            required: [true, "Order total amount is required"],
            min: 0
        },
        total: {
            type: Number,
            min: 0
        },
        paymentMethod: {
            type: String,
            enum: ["COD", "Online", "upi", "card", "cash"],
            default: "COD"
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed", "refunded"],
            default: "pending"
        },
        status: {
            type: String,
            enum: [
                "Pending", "Preparing", "Out for Delivery", "Delivered", "Cancelled",
                "pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"
            ],
            default: "Pending"
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        notes: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        }
    },
    { timestamps: true }
);

// Pre-save synchronization for backward compatibility
orderSchema.pre("validate", function () {
    if (!this.orderNumber && this.orderCode) {
        this.orderNumber = this.orderCode;
    } else if (!this.orderNumber) {
        this.orderNumber = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    }
    if (!this.orderCode) {
        this.orderCode = this.orderNumber;
    }

    if (this.totalAmount !== undefined && this.total === undefined) {
        this.total = this.totalAmount;
    } else if (this.total !== undefined && this.totalAmount === undefined) {
        this.totalAmount = this.total;
    }

    // Ensure items have unitPrice and price populated
    if (Array.isArray(this.items)) {
        for (const item of this.items) {
            if (item.price !== undefined && item.unitPrice === undefined) {
                item.unitPrice = item.price;
            } else if (item.unitPrice !== undefined && item.price === undefined) {
                item.price = item.unitPrice;
            }
        }
    }
});

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, createdAt: 1 });

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;

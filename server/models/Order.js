const mongoose = require("mongoose")

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  image: String,
  price: {
    type: Number,
    required: true,
    min: [0, "Price cannot be negative"],
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"],
  },
  size: {
    type: String,
    enum: ["small", "medium", "large", "extra-large"],
  },
  customizations: [
    {
      name: String,
      option: String,
      price: { type: Number, default: 0 },
    },
  ],
})

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Total amount cannot be negative"],
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["card", "cash", "digital_wallet"],
      default: "card",
    },
    paymentIntentId: String, // For Stripe integration
    deliveryInfo: {
      type: {
        type: String,
        enum: ["pickup", "delivery"],
        default: "pickup",
      },
      address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: { type: String, default: "USA" },
      },
      phoneNumber: String,
      instructions: String,
    },
    estimatedDeliveryTime: Date,
    actualDeliveryTime: Date,
    notes: String,
    discount: {
      code: String,
      amount: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 },
    },
    tax: {
      type: Number,
      default: 0,
    },
    tip: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
)

// Indexes for better query performance
orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ status: 1 })
orderSchema.index({ paymentStatus: 1 })
orderSchema.index({ createdAt: -1 })

// Calculate total with tax and tip
orderSchema.methods.calculateTotal = function () {
  const subtotal = this.items.reduce((total, item) => {
    const itemTotal = item.price * item.quantity
    const customizationTotal = item.customizations.reduce((sum, custom) => sum + custom.price, 0)
    return total + itemTotal + customizationTotal
  }, 0)

  return subtotal + this.tax + this.tip - this.discount.amount
}

// Pre-save middleware to calculate total
orderSchema.pre("save", function (next) {
  if (this.isModified("items") || this.isModified("tax") || this.isModified("tip") || this.isModified("discount")) {
    this.totalAmount = this.calculateTotal()
  }
  next()
})

module.exports = mongoose.model("Order", orderSchema)

const mongoose = require("mongoose")

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [100, "Product name cannot be more than 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      maxlength: [500, "Description cannot be more than 500 characters"],
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
      enum: ["coffee", "tea", "frappuccino", "food", "merchandise"],
      lowercase: true,
    },
    image: {
      type: String,
      required: [true, "Product image is required"],
    },
    images: [
      {
        type: String,
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [5, "Rating cannot be more than 5"],
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    inventory: {
      type: Number,
      default: 0,
      min: [0, "Inventory cannot be negative"],
    },
    sizes: [
      {
        name: {
          type: String,
          required: true,
          enum: ["small", "medium", "large", "extra-large"],
        },
        price: {
          type: Number,
          required: true,
          min: [0, "Size price cannot be negative"],
        },
      },
    ],
    customizations: [
      {
        name: String,
        options: [
          {
            name: String,
            price: { type: Number, default: 0 },
          },
        ],
      },
    ],
    nutritionalInfo: {
      calories: Number,
      fat: Number,
      carbs: Number,
      protein: Number,
      sugar: Number,
      caffeine: Number,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
)

// Indexes for better query performance
productSchema.index({ category: 1 })
productSchema.index({ price: 1 })
productSchema.index({ rating: -1 })
productSchema.index({ createdAt: -1 })
productSchema.index({ name: "text", description: "text" })

// Virtual for average rating calculation
productSchema.virtual("averageRating").get(function () {
  return this.numReviews > 0 ? (this.rating / this.numReviews).toFixed(1) : 0
})

module.exports = mongoose.model("Product", productSchema)

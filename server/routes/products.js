const express = require("express")
const { body, validationResult, query } = require("express-validator")
const Product = require("../models/Product")
const { authenticateToken, requireAdmin, optionalAuth } = require("../middleware/auth")

const router = express.Router()

// @route   GET /api/products
// @desc    Get all products with filtering and pagination
// @access  Public
router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
    query("category")
      .optional()
      .isIn(["coffee", "tea", "frappuccino", "food", "merchandise"])
      .withMessage("Invalid category"),
    query("minPrice").optional().isFloat({ min: 0 }).withMessage("Min price must be non-negative"),
    query("maxPrice").optional().isFloat({ min: 0 }).withMessage("Max price must be non-negative"),
    query("search")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Search term must be between 1 and 100 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Validation failed",
          errors: errors.array(),
        })
      }

      const page = Number.parseInt(req.query.page) || 1
      // Raise sensible default page size for grid but keep bounded
      const limit = Math.min(Number.parseInt(req.query.limit) || 12, 50)
      const skip = (page - 1) * limit

      // Build filter object
      const filter = { isActive: true }

      if (req.query.category) {
        filter.category = req.query.category
      }

      if (req.query.minPrice || req.query.maxPrice) {
        filter.price = {}
        if (req.query.minPrice) filter.price.$gte = Number.parseFloat(req.query.minPrice)
        if (req.query.maxPrice) filter.price.$lte = Number.parseFloat(req.query.maxPrice)
      }

      if (req.query.search) {
        filter.$text = { $search: req.query.search }
      }

      if (req.query.featured === "true") {
        filter.featured = true
      }

      // Compact projection: only send fields needed for listing unless full=true
      const projection =
        req.query.full === "true" ? undefined : "name price image rating category featured inStock sizes createdAt"

      // Faster query with lean() and projection
      const products = await Product.find(filter, projection).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()

      const total = await Product.countDocuments(filter)

      // Add short-term caching headers to leverage browser/proxy cache
      res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=120")

      res.json({
        products,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalProducts: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
      })
    } catch (error) {
      console.error("Get products error:", error)
      res.status(500).json({ message: "Server error while fetching products" })
    }
  },
)

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found" })
    }

    res.json(product)
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Product not found" })
    }
    console.error("Get product error:", error)
    res.status(500).json({ message: "Server error while fetching product" })
  }
})

// @route   POST /api/products
// @desc    Create new product (Admin only)
// @access  Private/Admin
router.post(
  "/",
  authenticateToken,
  requireAdmin,
  [
    body("name").trim().isLength({ min: 1, max: 100 }).withMessage("Name must be between 1 and 100 characters"),
    body("description")
      .trim()
      .isLength({ min: 1, max: 500 })
      .withMessage("Description must be between 1 and 500 characters"),
    body("price").isFloat({ min: 0 }).withMessage("Price must be non-negative"),
    body("category").isIn(["coffee", "tea", "frappuccino", "food", "merchandise"]).withMessage("Invalid category"),
    body("image").isURL().withMessage("Image must be a valid URL"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Validation failed",
          errors: errors.array(),
        })
      }

      const product = new Product(req.body)
      await product.save()

      res.status(201).json({
        message: "Product created successfully",
        product,
      })
    } catch (error) {
      console.error("Create product error:", error)
      res.status(500).json({ message: "Server error while creating product" })
    }
  },
)

// @route   PUT /api/products/:id
// @desc    Update product (Admin only)
// @access  Private/Admin
router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage("Name must be between 1 and 100 characters"),
    body("description")
      .optional()
      .trim()
      .isLength({ min: 1, max: 500 })
      .withMessage("Description must be between 1 and 500 characters"),
    body("price").optional().isFloat({ min: 0 }).withMessage("Price must be non-negative"),
    body("category")
      .optional()
      .isIn(["coffee", "tea", "frappuccino", "food", "merchandise"])
      .withMessage("Invalid category"),
    body("image").optional().isURL().withMessage("Image must be a valid URL"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: "Validation failed",
          errors: errors.array(),
        })
      }

      const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })

      if (!product) {
        return res.status(404).json({ message: "Product not found" })
      }

      res.json({
        message: "Product updated successfully",
        product,
      })
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(404).json({ message: "Product not found" })
      }
      console.error("Update product error:", error)
      res.status(500).json({ message: "Server error while updating product" })
    }
  },
)

// @route   DELETE /api/products/:id
// @desc    Delete product (Admin only)
// @access  Private/Admin
router.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true })

    if (!product) {
      return res.status(404).json({ message: "Product not found" })
    }

    res.json({ message: "Product deleted successfully" })
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Product not found" })
    }
    console.error("Delete product error:", error)
    res.status(500).json({ message: "Server error while deleting product" })
  }
})

module.exports = router

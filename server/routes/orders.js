const express = require("express")
const { body, validationResult, query } = require("express-validator")
const Order = require("../models/Order")
const Product = require("../models/Product")
const { authenticateToken, requireAdmin } = require("../middleware/auth")

const router = express.Router()

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post(
  "/",
  authenticateToken,
  [
    body("items").isArray({ min: 1 }).withMessage("Order must contain at least one item"),
    body("items.*.product").isMongoId().withMessage("Invalid product ID"),
    body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
    body("deliveryInfo.type").optional().isIn(["pickup", "delivery"]).withMessage("Invalid delivery type"),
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

      const { items, deliveryInfo, notes } = req.body

      // Validate products and calculate total
      let totalAmount = 0
      const orderItems = []

      for (const item of items) {
        const product = await Product.findById(item.product)
        if (!product || !product.isActive) {
          return res.status(400).json({ message: `Product ${item.product} not found or inactive` })
        }

        if (!product.inStock || product.inventory < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${product.name}` })
        }

        const orderItem = {
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity: item.quantity,
          size: item.size,
          customizations: item.customizations || [],
        }

        // Calculate item total including customizations
        let itemTotal = product.price * item.quantity
        if (item.customizations) {
          const customizationTotal = item.customizations.reduce((sum, custom) => sum + (custom.price || 0), 0)
          itemTotal += customizationTotal * item.quantity
        }

        totalAmount += itemTotal
        orderItems.push(orderItem)
      }

      // Calculate tax (8% for example)
      const tax = totalAmount * 0.08

      // Create order
      const order = new Order({
        user: req.user._id,
        items: orderItems,
        totalAmount: totalAmount + tax,
        tax,
        deliveryInfo: deliveryInfo || { type: "pickup" },
        notes,
      })

      await order.save()

      // Update product inventory
      for (const item of items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { inventory: -item.quantity } })
      }

      // Populate order with product details
      await order.populate("items.product", "name image category")

      res.status(201).json({
        message: "Order created successfully",
        order,
      })
    } catch (error) {
      console.error("Create order error:", error)
      res.status(500).json({ message: "Server error while creating order" })
    }
  },
)

// @route   GET /api/orders/user
// @desc    Get current user's orders
// @access  Private
router.get(
  "/user",
  authenticateToken,
  [
    query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
    query("status")
      .optional()
      .isIn(["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"])
      .withMessage("Invalid status"),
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
      const limit = Number.parseInt(req.query.limit) || 10
      const skip = (page - 1) * limit

      const filter = { user: req.user._id }
      if (req.query.status) {
        filter.status = req.query.status
      }

      const orders = await Order.find(filter)
        .populate("items.product", "name image category")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)

      const total = await Order.countDocuments(filter)

      res.json({
        orders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalOrders: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
      })
    } catch (error) {
      console.error("Get user orders error:", error)
      res.status(500).json({ message: "Server error while fetching orders" })
    }
  },
)

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.product", "name image category")

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    // Check if user owns the order or is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json(order)
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Order not found" })
    }
    console.error("Get order error:", error)
    res.status(500).json({ message: "Server error while fetching order" })
  }
})

// @route   PUT /api/orders/:id/status
// @desc    Update order status (Admin only)
// @access  Private/Admin
router.put(
  "/:id/status",
  authenticateToken,
  requireAdmin,
  [
    body("status")
      .isIn(["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"])
      .withMessage("Invalid status"),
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

      const { status } = req.body
      const order = await Order.findByIdAndUpdate(
        req.params.id,
        {
          status,
          ...(status === "delivered" && { actualDeliveryTime: new Date() }),
        },
        { new: true },
      ).populate("items.product", "name image category")

      if (!order) {
        return res.status(404).json({ message: "Order not found" })
      }

      res.json({
        message: "Order status updated successfully",
        order,
      })
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(404).json({ message: "Order not found" })
      }
      console.error("Update order status error:", error)
      res.status(500).json({ message: "Server error while updating order status" })
    }
  },
)

// @route   GET /api/orders
// @desc    Get all orders (Admin only)
// @access  Private/Admin
router.get(
  "/",
  authenticateToken,
  requireAdmin,
  [
    query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
    query("status")
      .optional()
      .isIn(["pending", "confirmed", "preparing", "ready", "delivered", "cancelled"])
      .withMessage("Invalid status"),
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
      const limit = Number.parseInt(req.query.limit) || 10
      const skip = (page - 1) * limit

      const filter = {}
      if (req.query.status) {
        filter.status = req.query.status
      }

      const orders = await Order.find(filter)
        .populate("user", "name email")
        .populate("items.product", "name image category")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)

      const total = await Order.countDocuments(filter)

      res.json({
        orders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalOrders: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
      })
    } catch (error) {
      console.error("Get all orders error:", error)
      res.status(500).json({ message: "Server error while fetching orders" })
    }
  },
)

module.exports = router

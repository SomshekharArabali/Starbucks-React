const express = require("express")
const { query } = require("express-validator")
const User = require("../models/User")
const { authenticateToken, requireAdmin } = require("../middleware/auth")

const router = express.Router()

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get(
  "/",
  authenticateToken,
  requireAdmin,
  [
    query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
    query("limit").optional().isInt({ min: 1, max: 50 }).withMessage("Limit must be between 1 and 50"),
    query("search")
      .optional()
      .isLength({ min: 1, max: 100 })
      .withMessage("Search term must be between 1 and 100 characters"),
  ],
  async (req, res) => {
    try {
      const page = Number.parseInt(req.query.page) || 1
      const limit = Number.parseInt(req.query.limit) || 10
      const skip = (page - 1) * limit

      const filter = {}
      if (req.query.search) {
        filter.$or = [
          { name: { $regex: req.query.search, $options: "i" } },
          { email: { $regex: req.query.search, $options: "i" } },
        ]
      }

      const users = await User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit)

      const total = await User.countDocuments(filter)

      res.json({
        users,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalUsers: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1,
        },
      })
    } catch (error) {
      console.error("Get users error:", error)
      res.status(500).json({ message: "Server error while fetching users" })
    }
  },
)

// @route   GET /api/users/:id
// @desc    Get user by ID (Admin only)
// @access  Private/Admin
router.get("/:id", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password")

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json(user)
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "User not found" })
    }
    console.error("Get user error:", error)
    res.status(500).json({ message: "Server error while fetching user" })
  }
})

// @route   PUT /api/users/:id/status
// @desc    Update user status (Admin only)
// @access  Private/Admin
router.put("/:id/status", authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { isActive } = req.body

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be a boolean value" })
    }

    const user = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true }).select("-password")

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json({
      message: `User ${isActive ? "activated" : "deactivated"} successfully`,
      user,
    })
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ message: "User not found" })
    }
    console.error("Update user status error:", error)
    res.status(500).json({ message: "Server error while updating user status" })
  }
})

module.exports = router

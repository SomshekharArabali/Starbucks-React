const mongoose = require("mongoose")
const User = require("../models/User")
require("dotenv").config()

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/starbucks")
    console.log("Connected to MongoDB")

    const adminData = {
      name: "Super Admin",
      email: "superadmin@starbucks.com",
      password: "SuperAdmin123!",
      role: "admin",
    }

    // Check if admin already exists
    const existingAdmin = await User.findByEmail(adminData.email)
    if (existingAdmin) {
      console.log("Admin user already exists")
      process.exit(0)
    }

    const admin = new User(adminData)
    await admin.save()

    console.log("Admin user created successfully!")
    console.log(`Email: ${adminData.email}`)
    console.log(`Password: ${adminData.password}`)

    process.exit(0)
  } catch (error) {
    console.error("Error creating admin:", error)
    process.exit(1)
  }
}

createAdmin()

const mongoose = require("mongoose")
const Product = require("../models/Product")
const User = require("../models/User")
require("dotenv").config()

const products = [
  {
    name: "Strawberry Frappuccino",
    description: "A delightful blend of strawberry flavors with whipped cream and colorful toppings",
    price: 12.4,
    category: "frappuccino",
    image: "/images/shop1.png",
    rating: 4.5,
    numReviews: 125,
    inStock: true,
    inventory: 50,
    sizes: [
      { name: "small", price: 10.4 },
      { name: "medium", price: 12.4 },
      { name: "large", price: 14.4 },
    ],
    customizations: [
      {
        name: "Milk Type",
        options: [
          { name: "Whole Milk", price: 0 },
          { name: "Almond Milk", price: 0.6 },
          { name: "Oat Milk", price: 0.7 },
          { name: "Soy Milk", price: 0.6 },
        ],
      },
      {
        name: "Sweetness",
        options: [
          { name: "Regular", price: 0 },
          { name: "Extra Sweet", price: 0.5 },
          { name: "Less Sweet", price: 0 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 320,
      fat: 12,
      carbs: 48,
      protein: 6,
      sugar: 42,
      caffeine: 75,
    },
    featured: true,
  },
  {
    name: "Caramel Frappuccino",
    description: "Rich caramel blended with coffee and topped with whipped cream and caramel drizzle",
    price: 12.4,
    category: "frappuccino",
    image: "/images/shop2.png",
    rating: 4.7,
    numReviews: 89,
    inStock: true,
    inventory: 45,
    sizes: [
      { name: "small", price: 10.4 },
      { name: "medium", price: 12.4 },
      { name: "large", price: 14.4 },
    ],
    customizations: [
      {
        name: "Milk Type",
        options: [
          { name: "Whole Milk", price: 0 },
          { name: "Almond Milk", price: 0.6 },
          { name: "Oat Milk", price: 0.7 },
          { name: "Soy Milk", price: 0.6 },
        ],
      },
      {
        name: "Extra Shots",
        options: [
          { name: "None", price: 0 },
          { name: "1 Shot", price: 0.75 },
          { name: "2 Shots", price: 1.5 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 340,
      fat: 14,
      carbs: 52,
      protein: 5,
      sugar: 46,
      caffeine: 95,
    },
    featured: true,
  },
  {
    name: "Vanilla Latte",
    description: "Smooth espresso combined with steamed milk and vanilla syrup",
    price: 11.2,
    category: "coffee",
    image: "/images/shop1.png",
    rating: 4.3,
    numReviews: 156,
    inStock: true,
    inventory: 60,
    sizes: [
      { name: "small", price: 9.2 },
      { name: "medium", price: 11.2 },
      { name: "large", price: 13.2 },
    ],
    customizations: [
      {
        name: "Milk Type",
        options: [
          { name: "Whole Milk", price: 0 },
          { name: "Almond Milk", price: 0.6 },
          { name: "Oat Milk", price: 0.7 },
          { name: "Soy Milk", price: 0.6 },
        ],
      },
      {
        name: "Syrup Pumps",
        options: [
          { name: "2 Pumps", price: 0 },
          { name: "3 Pumps", price: 0 },
          { name: "4 Pumps", price: 0.5 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 250,
      fat: 9,
      carbs: 35,
      protein: 12,
      sugar: 33,
      caffeine: 150,
    },
  },
  {
    name: "Green Tea Latte",
    description: "Premium matcha green tea blended with steamed milk",
    price: 10.8,
    category: "tea",
    image: "/images/shop2.png",
    rating: 4.1,
    numReviews: 78,
    inStock: true,
    inventory: 35,
    sizes: [
      { name: "small", price: 8.8 },
      { name: "medium", price: 10.8 },
      { name: "large", price: 12.8 },
    ],
    customizations: [
      {
        name: "Milk Type",
        options: [
          { name: "Whole Milk", price: 0 },
          { name: "Almond Milk", price: 0.6 },
          { name: "Oat Milk", price: 0.7 },
          { name: "Soy Milk", price: 0.6 },
        ],
      },
      {
        name: "Sweetness",
        options: [
          { name: "Regular", price: 0 },
          { name: "Extra Sweet", price: 0.5 },
          { name: "Less Sweet", price: 0 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 240,
      fat: 7,
      carbs: 37,
      protein: 10,
      sugar: 32,
      caffeine: 80,
    },
  },
  {
    name: "Chocolate Croissant",
    description: "Buttery, flaky croissant filled with rich chocolate",
    price: 4.5,
    category: "food",
    image: "/images/shop1.png",
    rating: 4.6,
    numReviews: 203,
    inStock: true,
    inventory: 25,
    nutritionalInfo: {
      calories: 280,
      fat: 16,
      carbs: 28,
      protein: 6,
      sugar: 8,
      caffeine: 0,
    },
  },
]

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/starbucks")
    console.log("Connected to MongoDB")

    // Clear existing data
    await Product.deleteMany({})
    await User.deleteMany({})
    console.log("Cleared existing data")

    // Create admin user
    const adminUser = new User({
      name: "Admin User",
      email: "admin@starbucks.com",
      password: "admin123",
      role: "admin",
    })
    await adminUser.save()
    console.log("Created admin user")

    // Create test user
    const testUser = new User({
      name: "Test User",
      email: "test@example.com",
      password: "test123",
      role: "user",
    })
    await testUser.save()
    console.log("Created test user")

    // Insert products
    await Product.insertMany(products)
    console.log("Inserted products")

    console.log("Database seeded successfully!")
    console.log("\nLogin credentials:")
    console.log("Admin: admin@starbucks.com / admin123")
    console.log("User: test@example.com / test123")

    process.exit(0)
  } catch (error) {
    console.error("Error seeding database:", error)
    process.exit(1)
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase()
}

module.exports = seedDatabase

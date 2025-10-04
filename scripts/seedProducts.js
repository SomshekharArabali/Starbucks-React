const mongoose = require("mongoose")
const Product = require("../server/models/Product")
require("dotenv").config({ path: "../server/.env" })

const sampleProducts = [
  {
    name: "Caramel Macchiato",
    description:
      "Freshly steamed milk with vanilla-flavored syrup marked with espresso and topped with a caramel drizzle",
    price: 4.95,
    category: "coffee",
    image: "/images/shop1.png",
    sizes: [
      { name: "Tall", price: 4.95 },
      { name: "Grande", price: 5.45 },
      { name: "Venti", price: 5.95 },
    ],
    customizations: [
      {
        name: "Milk Type",
        options: [
          { name: "Whole Milk", price: 0 },
          { name: "2% Milk", price: 0 },
          { name: "Almond Milk", price: 0.65 },
          { name: "Coconut Milk", price: 0.65 },
          { name: "Oat Milk", price: 0.65 },
        ],
      },
      {
        name: "Syrup",
        options: [
          { name: "Vanilla", price: 0 },
          { name: "Caramel", price: 0.65 },
          { name: "Hazelnut", price: 0.65 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 250,
      fat: 7,
      carbs: 34,
      protein: 10,
    },
    inStock: true,
    featured: true,
  },
  {
    name: "Iced Coffee Frappuccino",
    description: "Coffee frappuccino blended beverage with whipped cream",
    price: 5.25,
    category: "frappuccino",
    image: "/images/shop2.png",
    sizes: [
      { name: "Tall", price: 5.25 },
      { name: "Grande", price: 5.75 },
      { name: "Venti", price: 6.25 },
    ],
    customizations: [
      {
        name: "Whipped Cream",
        options: [
          { name: "With Whip", price: 0 },
          { name: "No Whip", price: 0 },
        ],
      },
      {
        name: "Extra Shots",
        options: [
          { name: "Regular", price: 0 },
          { name: "Extra Shot", price: 0.75 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 230,
      fat: 3,
      carbs: 50,
      protein: 3,
    },
    inStock: true,
    featured: true,
  },
  {
    name: "Pike Place Roast",
    description: "Our signature medium roast with a rich, smooth taste",
    price: 2.45,
    category: "coffee",
    image: "/images/home.png",
    sizes: [
      { name: "Short", price: 2.45 },
      { name: "Tall", price: 2.65 },
      { name: "Grande", price: 2.95 },
      { name: "Venti", price: 3.25 },
    ],
    customizations: [
      {
        name: "Additions",
        options: [
          { name: "Cream", price: 0 },
          { name: "Sugar", price: 0 },
          { name: "Honey", price: 0.65 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 5,
      fat: 0,
      carbs: 0,
      protein: 1,
    },
    inStock: true,
    featured: false,
  },
  {
    name: "Green Tea Latte",
    description: "Smooth and creamy matcha sweetened just right and served with steamed milk",
    price: 4.45,
    category: "tea",
    image: "/images/home.png",
    sizes: [
      { name: "Tall", price: 4.45 },
      { name: "Grande", price: 4.95 },
      { name: "Venti", price: 5.45 },
    ],
    customizations: [
      {
        name: "Milk Type",
        options: [
          { name: "Whole Milk", price: 0 },
          { name: "Almond Milk", price: 0.65 },
          { name: "Coconut Milk", price: 0.65 },
        ],
      },
      {
        name: "Sweetness",
        options: [
          { name: "Regular", price: 0 },
          { name: "Half Sweet", price: 0 },
          { name: "Extra Sweet", price: 0.65 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 240,
      fat: 7,
      carbs: 32,
      protein: 12,
    },
    inStock: true,
    featured: false,
  },
  {
    name: "Chocolate Croissant",
    description: "A buttery, flaky pastry with rich chocolate",
    price: 3.45,
    category: "food",
    image: "/images/home.png",
    sizes: [{ name: "Regular", price: 3.45 }],
    customizations: [
      {
        name: "Temperature",
        options: [
          { name: "Warmed", price: 0 },
          { name: "Room Temperature", price: 0 },
        ],
      },
    ],
    nutritionalInfo: {
      calories: 300,
      fat: 17,
      carbs: 31,
      protein: 6,
    },
    inStock: true,
    featured: false,
  },
]

const seedProducts = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/starbucks")
    console.log("Connected to MongoDB")

    // Clear existing products
    await Product.deleteMany({})
    console.log("Cleared existing products")

    // Insert sample products
    await Product.insertMany(sampleProducts)
    console.log("Sample products inserted successfully")

    console.log(`Inserted ${sampleProducts.length} products`)
    process.exit(0)
  } catch (error) {
    console.error("Error seeding products:", error)
    process.exit(1)
  }
}

seedProducts()

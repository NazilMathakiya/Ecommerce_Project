
import dotenv from "dotenv";
import mongoose from "mongoose";

import Product from "../src/models/Product";

dotenv.config({ path: ".env.local" });

const sampleProducts = [
  {
    name: "Wireless Headphones",
    description:
      "Enjoy high-quality sound with comfortable wireless headphones. Perfect for music, calls, and everyday use.",
    price: 1499,
    stock: 15,
    category: "Electronics",
    subCategory: "Audio",
    brand: "SoundMax",
    images: [],
    variants: [],
    rating: 0,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Smart Watch",
    description:
      "Track your daily activity, monitor your fitness, and stay connected with this smart watch.",
    price: 2499,
    stock: 10,
    category: "Electronics",
    subCategory: "Wearables",
    brand: "TechPro",
    images: [],
    variants: [],
    rating: 0,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Casual T-Shirt",
    description:
      "A comfortable casual T-shirt suitable for everyday wear.",
    price: 799,
    stock: 20,
    category: "Fashion",
    subCategory: "Clothing",
    brand: "UrbanStyle",
    images: [],
    variants: [
      { name: "Size", options: ["S", "M", "L", "XL"] },
      { name: "Color", options: ["Black", "White", "Blue"] },
    ],
    rating: 0,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Running Shoes",
    description:
      "Lightweight and comfortable running shoes for everyday activities.",
    price: 1999,
    stock: 12,
    category: "Fashion",
    subCategory: "Footwear",
    brand: "RunFast",
    images: [],
    variants: [
      { name: "Size", options: ["7", "8", "9", "10"] },
    ],
    rating: 0,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Coffee Maker",
    description:
      "Prepare fresh coffee at home with this easy-to-use coffee maker.",
    price: 1799,
    stock: 8,
    category: "Home & Kitchen",
    subCategory: "Appliances",
    brand: "HomeEssentials",
    images: [],
    variants: [],
    rating: 0,
    numReviews: 0,
    isActive: true,
  },
  {
    name: "Programming Book",
    description:
      "Improve your programming knowledge with this useful learning book.",
    price: 599,
    stock: 25,
    category: "Books",
    subCategory: "Education",
    brand: "CodeLearn",
    images: [],
    variants: [],
    rating: 0,
    numReviews: 0,
    isActive: true,
  },
];

async function seedProducts() {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing from .env.local");
    }

    await mongoose.connect(mongoUri);
    console.log("MongoDB connected.");

    for (const product of sampleProducts) {
      await Product.updateOne(
        { name: product.name, brand: product.brand },
        { $setOnInsert: product },
        { upsert: true }
      );
    }

    console.log("Sample products seeded successfully.");
  } catch (error) {
    console.error("Error seeding products:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();

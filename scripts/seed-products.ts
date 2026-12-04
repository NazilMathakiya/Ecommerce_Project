
import dotenv from "dotenv";
import mongoose from "mongoose";
import { readFile } from "node:fs/promises";
import path from "node:path";

import Product from "../src/models/Product";

dotenv.config({ path: ".env.local" });

type SeedProduct = {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory?: string;
  brand: string;
  images: string[];
  variants: {
    name: string;
    options: string[];
  }[];
  rating?: number;
  numReviews?: number;
  isActive?: boolean;
};

function validateProducts(products: unknown): SeedProduct[] {
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error("product.json must contain a non-empty product array.");
  }

  for (const [index, product] of products.entries()) {
    if (
      !product ||
      typeof product.name !== "string" ||
      typeof product.description !== "string" ||
      typeof product.price !== "number" ||
      typeof product.stock !== "number" ||
      typeof product.category !== "string" ||
      typeof product.brand !== "string" ||
      !Array.isArray(product.images) ||
      !Array.isArray(product.variants)
    ) {
      throw new Error(`Invalid product data at index ${index}.`);
    }
  }

  return products as SeedProduct[];
}

async function seedProducts() {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing from .env.local");
    }

    const filePath = path.join(process.cwd(), "data", "product.json");
    const fileContent = await readFile(filePath, "utf-8");
    const products = validateProducts(JSON.parse(fileContent));

    await mongoose.connect(mongoUri);
    console.log("MongoDB connected.");

    let inserted = 0;
    let alreadyPresent = 0;
    let imagesUpdated = 0;

    for (const product of products) {
      const existingProduct = await Product.findOne({
        name: product.name,
        brand: product.brand,
      })
        .select("_id images")
        .lean();

      if (existingProduct) {
        alreadyPresent++;

        // Add dataset images to older matching products only when
        // they do not already have images.
        if (
          (!existingProduct.images || existingProduct.images.length === 0) &&
          product.images.length > 0
        ) {
          await Product.updateOne(
            { _id: existingProduct._id },
            { $set: { images: product.images } }
          );
          imagesUpdated++;
        }

        continue;
      }

      await Product.create(product);
      inserted++;
    }

    console.log("Product seeding completed.");
    console.log(`Products inserted: ${inserted}`);
    console.log(`Products already present: ${alreadyPresent}`);
    console.log(`Existing products with images updated: ${imagesUpdated}`);
    console.log(`Products in dataset: ${products.length}`);
  } catch (error) {
    console.error(
      "Product seeding failed:",
      error instanceof Error ? error.message : error
    );
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedProducts();

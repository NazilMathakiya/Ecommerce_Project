
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";

async function isAdmin() {
  const session = await getServerSession(authOptions);

  return session?.user?.role === "ADMIN";
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectToDatabase();

    const products = await Product.find()
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Fetch admin products error:", error);

    return NextResponse.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      name,
      description,
      price,
      stock,
      category,
      subCategory,
      brand,
      images,
      variants,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      typeof category !== "string" ||
      !category.trim() ||
      typeof brand !== "string" ||
      !brand.trim()
    ) {
      return NextResponse.json(
        { message: "Please provide valid product details" },
        { status: 400 }
      );
    }

    if (
      (images !== undefined &&
        (!Array.isArray(images) ||
          !images.every((image) => typeof image === "string"))) ||
      (variants !== undefined && !Array.isArray(variants))
    ) {
      return NextResponse.json(
        { message: "Invalid images or variants" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price,
      stock,
      category: category.trim(),
      subCategory:
        typeof subCategory === "string" ? subCategory.trim() : "",
      brand: brand.trim(),
      images: images || [],
      variants: variants || [],
    });

    return NextResponse.json(
      {
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create admin product error:", error);

    return NextResponse.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}

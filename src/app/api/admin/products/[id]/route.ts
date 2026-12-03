import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

function revalidateProductPages(id: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${id}`);
  revalidatePath("/categories", "layout");
}

export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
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
      !Array.isArray(images) ||
      !images.every((image) => typeof image === "string") ||
      !Array.isArray(variants)
    ) {
      return NextResponse.json(
        { message: "Invalid images or variants" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const product = await Product.findByIdAndUpdate(
      id,
      {
        name: name.trim(),
        description: description.trim(),
        price,
        stock,
        category: category.trim(),
        subCategory:
          typeof subCategory === "string" ? subCategory.trim() : "",
        brand: brand.trim(),
        images,
        variants,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    revalidateProductPages(id);

    return NextResponse.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update admin product error:", error);

    return NextResponse.json(
      { message: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const product = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    revalidateProductPages(id);

    return NextResponse.json({
      message: "Product deactivated successfully",
    });
  } catch (error) {
    console.error("Delete admin product error:", error);

    return NextResponse.json(
      { message: "Failed to deactivate product" },
      { status: 500 }
    );
  }
}
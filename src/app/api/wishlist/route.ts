
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Product from "@/models/Product";

// Get logged-in user's wishlist
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login to view your wishlist" },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const user = await User.findById(session.user.id)
      .populate({
        path: "wishlist",
        match: { isActive: true },
      });

    return NextResponse.json({
      wishlist: user?.wishlist || [],
    });
  } catch (error) {
    console.error("Get wishlist error:", error);

    return NextResponse.json(
      { message: "Failed to fetch wishlist" },
      { status: 500 }
    );
  }
}

// Add a product to wishlist
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login to add wishlist products" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const productId = body.productId;

    if (!mongoose.isValidObjectId(productId)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    await User.findByIdAndUpdate(session.user.id, {
      $addToSet: { wishlist: productId },
    });

    return NextResponse.json({
      message: "Product added to wishlist",
    });
  } catch (error) {
    console.error("Add wishlist error:", error);

    return NextResponse.json(
      { message: "Failed to add product to wishlist" },
      { status: 500 }
    );
  }
}

// Remove a product from wishlist
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login to update your wishlist" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const productId = body.productId;

    if (!mongoose.isValidObjectId(productId)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    await User.findByIdAndUpdate(session.user.id, {
      $pull: { wishlist: productId },
    });

    return NextResponse.json({
      message: "Product removed from wishlist",
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);

    return NextResponse.json(
      { message: "Failed to remove product from wishlist" },
      { status: 500 }
    );
  }
}

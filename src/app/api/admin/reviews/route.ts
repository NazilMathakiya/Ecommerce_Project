
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Review from "@/models/Review";
import Product from "@/models/Product";

async function checkAdmin() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { message: "Please log in" },
      { status: 401 }
    );
  }

  if (session.user.role !== "ADMIN") {
    return NextResponse.json(
      { message: "Admin access required" },
      { status: 403 }
    );
  }

  return null;
}

export async function GET() {
  try {
    const authError = await checkAdmin();
    if (authError) return authError;

    await connectToDatabase();

    const reviews = await Review.find()
      .populate("user", "name email")
      .populate("product", "name images")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Admin reviews error:", error);

    return NextResponse.json(
      { message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const authError = await checkAdmin();
    if (authError) return authError;

    const { reviewId } = await request.json();

    if (
      typeof reviewId !== "string" ||
      !mongoose.isValidObjectId(reviewId)
    ) {
      return NextResponse.json(
        { message: "Invalid review ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const review = await Review.findById(reviewId);

    if (!review) {
      return NextResponse.json(
        { message: "Review not found" },
        { status: 404 }
      );
    }

    const productId = review.product;

    await Review.findByIdAndDelete(reviewId);

    const ratingData = await Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(String(productId)),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    await Product.findByIdAndUpdate(productId, {
      rating: ratingData[0]?.averageRating ?? 0,
      numReviews: ratingData[0]?.totalReviews ?? 0,
    });

    return NextResponse.json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error);

    return NextResponse.json(
      { message: "Failed to delete review" },
      { status: 500 }
    );
  }
}

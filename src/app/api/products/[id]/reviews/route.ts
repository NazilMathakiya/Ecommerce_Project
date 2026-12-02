
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";
import Order from "@/models/Order";

type RouteParams = {
  params: Promise<{ id: string }>;
};

// Get all reviews for a product
export async function GET(
  request: Request,
  { params }: RouteParams
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const reviews = await Review.find({ product: id })
      .populate("user", "name image")
      .sort({ createdAt: -1 });

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Get reviews error:", error);

    return NextResponse.json(
      { message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// Add a product review
export async function POST(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please login to submit a review" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const rating = Number(body.rating);
    const comment = body.comment?.trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 3) {
      return NextResponse.json(
        { message: "Review must contain at least 3 characters" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const product = await Product.findById(id);

    if (!product || !product.isActive) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const purchasedOrder = await Order.findOne({
      user: session.user.id,
      status: "DELIVERED",
      "items.product": id,
    });

    if (!purchasedOrder) {
      return NextResponse.json(
        { message: "You can review this product after it is delivered" },
        { status: 403 }
      );
    }

    const existingReview = await Review.findOne({
      product: id,
      user: session.user.id,
    });

    if (existingReview) {
      return NextResponse.json(
        { message: "You have already reviewed this product" },
        { status: 409 }
      );
    }

    await Review.create({
      product: id,
      user: session.user.id,
      rating,
      comment,
      isVerifiedPurchase: true,
    });

    const ratingData = await Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    await Product.findByIdAndUpdate(id, {
      rating: ratingData[0].averageRating,
      numReviews: ratingData[0].totalReviews,
    });

    return NextResponse.json(
      { message: "Review submitted successfully" },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "You have already reviewed this product" },
        { status: 409 }
      );
    }

    console.error("Create review error:", error);

    return NextResponse.json(
      { message: "Failed to submit review" },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import {
  getProductReviews,
  createProductReview,
} from "@/lib/services/review.service";

type RouteParams = {
  params: Promise<{ id: string }>;
};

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

    const reviews = await getProductReviews(id);

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Get reviews error:", error);

    return NextResponse.json(
      { message: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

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

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    const rating = Number(body.rating);
    const comment =
      typeof body.comment === "string" ? body.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    if (comment.length < 3 || comment.length > 1000) {
      return NextResponse.json(
        { message: "Review must contain 3 to 1000 characters" },
        { status: 400 }
      );
    }

    await createProductReview({
      productId: id,
      userId: session.user.id,
      rating,
      comment,
    });

    return NextResponse.json(
      { message: "Review submitted successfully" },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    if (message === "PURCHASE_NOT_DELIVERED") {
      return NextResponse.json(
        { message: "You can review this product after it is delivered" },
        { status: 403 }
      );
    }

    if (message === "REVIEW_ALREADY_EXISTS") {
      return NextResponse.json(
        { message: "You have already reviewed this product" },
        { status: 409 }
      );
    }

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

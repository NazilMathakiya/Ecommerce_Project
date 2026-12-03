
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Review from "@/models/Review";
import Product from "@/models/Product";

type RouteParams = {
  params: Promise<{ id: string }>;
};

async function updateProductRating(productId: string) {
  const ratingData = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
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
    rating: ratingData[0]?.averageRating || 0,
    numReviews: ratingData[0]?.totalReviews || 0,
  });
}

// Edit your own review
export async function PATCH(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid review ID" },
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

    if (!comment || comment.length < 3 || comment.length > 1000) {
      return NextResponse.json(
        { message: "Review must contain 3 to 1000 characters" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const review = await Review.findOne({
      _id: id,
      user: session.user.id,
    });

    if (!review) {
      return NextResponse.json(
        { message: "Review not found or access denied" },
        { status: 404 }
      );
    }

    review.rating = rating;
    review.comment = comment;

    await review.save();
    await updateProductRating(review.product.toString());

    return NextResponse.json({
      message: "Review updated successfully",
    });
  } catch (error) {
    console.error("Update review error:", error);

    return NextResponse.json(
      { message: "Failed to update review" },
      { status: 500 }
    );
  }
}

// Delete your own review
export async function DELETE(
  request: Request,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { message: "Invalid review ID" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const review = await Review.findOneAndDelete({
      _id: id,
      user: session.user.id,
    });

    if (!review) {
      return NextResponse.json(
        { message: "Review not found or access denied" },
        { status: 404 }
      );
    }

    await updateProductRating(review.product.toString());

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

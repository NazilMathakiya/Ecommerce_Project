
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import {
  updateOwnReview,
  deleteOwnReview,
} from "@/lib/services/review.service";

type RouteParams = {
  params: Promise<{ id: string }>;
};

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

    await updateOwnReview({
      reviewId: id,
      userId: session.user.id,
      rating,
      comment,
    });

    return NextResponse.json({
      message: "Review updated successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "REVIEW_NOT_FOUND") {
      return NextResponse.json(
        { message: "Review not found or access denied" },
        { status: 404 }
      );
    }

    console.error("Update review error:", error);

    return NextResponse.json(
      { message: "Failed to update review" },
      { status: 500 }
    );
  }
}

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

    await deleteOwnReview(id, session.user.id);

    return NextResponse.json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "REVIEW_NOT_FOUND") {
      return NextResponse.json(
        { message: "Review not found or access denied" },
        { status: 404 }
      );
    }

    console.error("Delete review error:", error);

    return NextResponse.json(
      { message: "Failed to delete review" },
      { status: 500 }
    );
  }
}

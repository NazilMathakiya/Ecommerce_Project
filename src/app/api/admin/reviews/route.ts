
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import {
  getAllReviewsForAdmin,
  deleteReviewAsAdmin,
} from "@/lib/services/review.service";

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

    const reviews = await getAllReviewsForAdmin();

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

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 }
      );
    }

    const { reviewId } = body;

    if (
      typeof reviewId !== "string" ||
      !mongoose.isValidObjectId(reviewId)
    ) {
      return NextResponse.json(
        { message: "Invalid review ID" },
        { status: 400 }
      );
    }

    await deleteReviewAsAdmin(reviewId);

    return NextResponse.json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "REVIEW_NOT_FOUND") {
      return NextResponse.json(
        { message: "Review not found" },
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

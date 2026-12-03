
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Review from "@/models/Review";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to view your reviews" },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const reviews = await Review.find({
      user: session.user.id,
    })
      .select("product rating comment isVerifiedPurchase createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      { reviews },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Fetch my reviews error:", error);

    return NextResponse.json(
      { message: "Failed to fetch your reviews" },
      { status: 500 }
    );
  }
}

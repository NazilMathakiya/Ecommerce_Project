
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import RevenueEntry from "@/models/RevenueEntry";

export async function GET() {
  try {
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

    await connectToDatabase();

    const entries = await RevenueEntry.find()
      .populate("order", "orderNumber")
      .sort({ createdAt: -1 })
      .lean();

    const totalSales = entries
      .filter((entry) => entry.type === "SALE")
      .reduce((total, entry) => total + entry.amount, 0);

    const totalRefunds = entries
      .filter((entry) => entry.type === "REFUND")
      .reduce((total, entry) => total + Math.abs(entry.amount), 0);

    const netRevenue = totalSales - totalRefunds;

    return NextResponse.json({
      summary: {
        totalSales,
        totalRefunds,
        netRevenue,
      },
      entries,
    });
  } catch (error) {
    console.error("Admin revenue error:", error);

    return NextResponse.json(
      { message: "Failed to fetch revenue data" },
      { status: 500 }
    );
  }
}

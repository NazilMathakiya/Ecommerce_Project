
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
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

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      pendingOrders,
      confirmedOrders,
      shippedOrders,
      deliveredOrders,
      totalProducts,
      activeProducts,
      totalCustomers,
      lowStockProducts,
      recentOrders,
      revenueSummary,
      monthlyRevenueSummary,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["PENDING", "PLACED"] } }),
      Order.countDocuments({ status: "CONFIRMED" }),
      Order.countDocuments({ status: "SHIPPED" }),
      Order.countDocuments({ status: "DELIVERED" }),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: "USER" }),
      Product.find({ isActive: true, stock: { $lte: 5 } })
        .select("name stock price")
        .sort({ stock: 1 })
        .limit(5)
        .lean(),
      Order.find()
        .populate("user", "name email")
        .select("orderNumber total status createdAt user")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      RevenueEntry.aggregate([
        {
          $group: {
            _id: "$type",
            total: { $sum: { $abs: "$amount" } },
          },
        },
      ]),
      RevenueEntry.aggregate([
        {
          $match: {
            createdAt: { $gte: monthStart },
          },
        },
        {
          $group: {
            _id: "$type",
            total: { $sum: { $abs: "$amount" } },
          },
        },
      ]),
    ]);

    const getRevenueTotals = (
      entries: { _id: string; total: number }[]
    ) => {
      const sales =
        entries.find((entry) => entry._id === "SALE")?.total || 0;

      const refunds =
        entries.find((entry) => entry._id === "REFUND")?.total || 0;

      return {
        sales,
        refunds,
        netRevenue: sales - refunds,
      };
    };

    return NextResponse.json({
      stats: {
        totalOrders,
        pendingOrders,
        confirmedOrders,
        shippedOrders,
        deliveredOrders,
        totalProducts,
        activeProducts,
        totalCustomers,
        lowStockCount: await Product.countDocuments({
          isActive: true,
          stock: { $lte: 5 },
        }),
      },
      revenue: getRevenueTotals(revenueSummary),
      monthlyRevenue: getRevenueTotals(monthlyRevenueSummary),
      lowStockProducts,
      recentOrders,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return NextResponse.json(
      { message: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}

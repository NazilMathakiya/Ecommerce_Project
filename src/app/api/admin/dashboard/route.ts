import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";

function getISTDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
  };
}

function getISTMidnight(date: Date) {
  const { year, month, day } = getISTDateParts(date);

  // IST is UTC + 5 hours 30 minutes.
  return new Date(
    Date.UTC(year, month - 1, day) - 5.5 * 60 * 60 * 1000
  );
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function getRevenueTotals(
  entries: { _id: string; total: number }[]
) {
  const sales =
    entries.find((entry) => entry._id === "SALE")?.total || 0;

  const refunds =
    entries.find((entry) => entry._id === "REFUND")?.total || 0;

  return {
    sales,
    refunds,
    netRevenue: sales - refunds,
  };
}

async function getRevenueForPeriod(start: Date, end: Date) {
  const entries = await RevenueEntry.aggregate([
    {
      $match: {
        createdAt: {
          $gte: start,
          $lt: end,
        },
      },
    },
    {
      $group: {
        _id: "$type",
        total: {
          $sum: {
            $abs: "$amount",
          },
        },
      },
    },
  ]);

  return getRevenueTotals(entries);
}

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

    const now = new Date();

    const todayStart = getISTMidnight(now);
    const tomorrowStart = addDays(todayStart, 1);
    const yesterdayStart = addDays(todayStart, -1);

    const currentWeekday = new Date(
      Date.UTC(
        getISTDateParts(now).year,
        getISTDateParts(now).month - 1,
        getISTDateParts(now).day
      )
    ).getUTCDay();

    // Monday = 0, Sunday = 6.
    const daysSinceMonday = (currentWeekday + 6) % 7;

    const thisWeekStart = addDays(todayStart, -daysSinceMonday);
    const nextWeekStart = addDays(thisWeekStart, 7);
    const lastWeekStart = addDays(thisWeekStart, -7);

    const monthStart = getISTMidnight(
      new Date(
        Date.UTC(
          getISTDateParts(now).year,
          getISTDateParts(now).month - 1,
          1
        )
      )
    );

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
      lowStockCount,
      recentOrders,
      revenueSummary,
      monthlyRevenueSummary,
      todayRevenue,
      yesterdayRevenue,
      thisWeekRevenue,
      lastWeekRevenue,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: { $in: ["PENDING", "PLACED"] } }),
      Order.countDocuments({ status: "CONFIRMED" }),
      Order.countDocuments({ status: "SHIPPED" }),
      Order.countDocuments({ status: "DELIVERED" }),
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      User.countDocuments({ role: "USER" }),

      Product.find({
        isActive: true,
        stock: { $lte: 5 },
      })
        .select("name stock price")
        .sort({ stock: 1 })
        .limit(5)
        .lean(),

      Product.countDocuments({
        isActive: true,
        stock: { $lte: 5 },
      }),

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

      getRevenueForPeriod(todayStart, tomorrowStart),
      getRevenueForPeriod(yesterdayStart, todayStart),
      getRevenueForPeriod(thisWeekStart, nextWeekStart),
      getRevenueForPeriod(lastWeekStart, thisWeekStart),
    ]);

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
        lowStockCount,
      },

      revenue: getRevenueTotals(revenueSummary),
      monthlyRevenue: getRevenueTotals(monthlyRevenueSummary),

      periodRevenue: {
        today: todayRevenue,
        yesterday: yesterdayRevenue,
        thisWeek: thisWeekRevenue,
        lastWeek: lastWeekRevenue,
      },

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
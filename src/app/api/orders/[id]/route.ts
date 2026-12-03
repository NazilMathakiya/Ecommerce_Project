
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";

import {
  canTransitionOrder,
  normalizeOrderStatus,
  type OrderStatus,
  type OrderRole,
} from "@/lib/order-status";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in" },
        { status: 401 }
      );
    }

    const role: OrderRole =
      session.user.role === "ADMIN" ? "ADMIN" : "USER";

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid order ID" },
        { status: 400 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const newStatus = body.status as OrderStatus;
    const reason =
      typeof body.reason === "string" ? body.reason.trim() : "";

    const reasonRequired = [
      "CANCELLED",
      "REJECTED",
      "RETURN_REQUESTED",
      "RETURNED",
      "RETURN_REJECTED",
    ].includes(newStatus);

    if (reasonRequired && (reason.length < 3 || reason.length > 500)) {
      return NextResponse.json(
        { message: "Please provide a reason between 3 and 500 characters" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const mongoSession = await mongoose.startSession();

    let updatedOrder = null;

    try {
      await mongoSession.withTransaction(async () => {
        const order = await Order.findById(id).session(mongoSession);

        if (!order) {
          throw new Error("ORDER_NOT_FOUND");
        }

        // Users can only manage their own orders.
        if (
          role === "USER" &&
          String(order.user) !== session.user.id
        ) {
          throw new Error("ORDER_FORBIDDEN");
        }

        const currentStatus = normalizeOrderStatus(order.status);

        if (!currentStatus || !canTransitionOrder(
          order.status,
          newStatus,
          role
        )) {
          throw new Error("INVALID_TRANSITION");
        }

        // Return requests must be made within 7 days of delivery.
        if (newStatus === "RETURN_REQUESTED") {
          if (!order.deliveredAt) {
            throw new Error("RETURN_WINDOW_EXPIRED");
          }

          const sevenDays = 7 * 24 * 60 * 60 * 1000;

          if (Date.now() - order.deliveredAt.getTime() > sevenDays) {
            throw new Error("RETURN_WINDOW_EXPIRED");
          }
        }

        // Restore stock only when cancellation, rejection or return is final.
        if (
          ["CANCELLED", "REJECTED", "RETURNED"].includes(newStatus)
        ) {
          for (const item of order.items) {
            await Product.updateOne(
              { _id: item.product },
              { $inc: { stock: item.quantity } },
              { session: mongoSession }
            );
          }
        }

        // Revenue is recorded only when the order is delivered.
        if (newStatus === "DELIVERED") {
          await RevenueEntry.updateOne(
            {
              order: order._id,
              type: "SALE",
            },
            {
              $set: {
                amount: order.total,
                createdAt: new Date(),
              },
            },
            {
              upsert: true,
              session: mongoSession,
            }
          );
        }

        // A return creates a negative revenue entry.
        if (newStatus === "RETURNED") {
          await RevenueEntry.updateOne(
            {
              order: order._id,
              type: "REFUND",
            },
            {
              $set: {
                amount: -order.total,
                createdAt: new Date(),
              },
            },
            {
              upsert: true,
              session: mongoSession,
            }
          );
        }

        // Cancelled/rejected orders must not have a SALE entry.
        if (newStatus === "CANCELLED" || newStatus === "REJECTED") {
          await RevenueEntry.deleteMany(
            {
              order: order._id,
              type: "SALE",
            },
            { session: mongoSession }
          );
        }

        order.status = newStatus;

        if (newStatus === "DELIVERED") {
          order.deliveredAt = new Date();
        }

        order.statusHistory.push({
          status: newStatus,
          changedBy: new mongoose.Types.ObjectId(session.user.id),
          role,
          note: reason || `Order status changed to ${newStatus}`,
          changedAt: new Date(),
        });

        await order.save({ session: mongoSession });

        updatedOrder = order;
      });
    } finally {
      await mongoSession.endSession();
    }

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "";

    if (message === "ORDER_NOT_FOUND") {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    if (message === "ORDER_FORBIDDEN") {
      return NextResponse.json(
        { message: "You cannot manage another user's order" },
        { status: 403 }
      );
    }

    if (message === "INVALID_TRANSITION") {
      return NextResponse.json(
        { message: "This order status transition is not allowed" },
        { status: 409 }
      );
    }

    if (message === "RETURN_WINDOW_EXPIRED") {
      return NextResponse.json(
        { message: "The 7-day return window has expired" },
        { status: 400 }
      );
    }

    console.error("Update order status error:", error);

    return NextResponse.json(
      { message: "Failed to update order status" },
      { status: 500 }
    );
  }
}

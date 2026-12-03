
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import {
  updateOrderStatus,
} from "@/lib/services/order.service";

import type {
  OrderRole,
  OrderStatus,
} from "@/lib/order-status";

const validStatuses: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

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

    if (
      !body ||
      typeof body.status !== "string" ||
      !validStatuses.includes(body.status as OrderStatus)
    ) {
      return NextResponse.json(
        { message: "Invalid order status" },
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
      "RETURN_REJECTED",
    ].includes(newStatus);

    if (reasonRequired && (reason.length < 3 || reason.length > 500)) {
      return NextResponse.json(
        {
          message:
            "Please provide a reason between 3 and 500 characters",
        },
        { status: 400 }
      );
    }

    const updatedOrder = await updateOrderStatus({
      orderId: id,
      userId: session.user.id,
      role,
      newStatus,
      reason,
    });

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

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

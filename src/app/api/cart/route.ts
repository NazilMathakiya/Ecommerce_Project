
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import {
  getUserCart,
  updateUserCart,
} from "@/lib/services/cart.service";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to view your cart" },
        { status: 401 }
      );
    }

    const cart = await getUserCart(session.user.id);

    return NextResponse.json({
      cart,
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return NextResponse.json(
      { message: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to update your cart" },
        { status: 401 }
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

    if (!Array.isArray(body.items)) {
      return NextResponse.json(
        { message: "Invalid cart items" },
        { status: 400 }
      );
    }

    for (const item of body.items) {
      if (
        !item ||
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        typeof item.variant !== "string"
      ) {
        return NextResponse.json(
          { message: "Invalid cart item data" },
          { status: 400 }
        );
      }
    }

    const cart = await updateUserCart(
      session.user.id,
      body.items
    );

    return NextResponse.json({
      message: "Cart updated successfully",
      cart,
    });
  } catch (error) {
    console.error("Update cart error:", error);

    return NextResponse.json(
      { message: "Failed to update cart" },
      { status: 500 }
    );
  }
}

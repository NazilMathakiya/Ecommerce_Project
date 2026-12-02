
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Cart from "@/models/Cart";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please log in to view your cart" },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const cart = await Cart.findOne({
      user: session.user.id,
    }).populate("items.product");

    return NextResponse.json({
      cart: cart ?? null,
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

    const body = await request.json();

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

    await connectToDatabase();

    const items = body.items.map(
      (item: {
        productId: string;
        variant: string;
        quantity: number;
      }) => ({
        product: item.productId,
        variant: item.variant,
        quantity: item.quantity,
      })
    );

    const cart = await Cart.findOneAndUpdate(
      { user: session.user.id },
      { $set: { items } },
      { new: true, upsert: true, runValidators: true }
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

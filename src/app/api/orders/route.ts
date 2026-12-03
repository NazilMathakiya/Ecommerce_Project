
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";
import { shippingAddressSchema } from "@/lib/validations";
import { createOrder } from "@/lib/services/order.service";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { message: "Please log in to place an order" },
      { status: 401 }
    );
  }

  try {
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const addressResult = shippingAddressSchema.safeParse(
      body.shippingAddress
    );

    if (!addressResult.success) {
      return NextResponse.json(
        {
          message: "Invalid shipping address",
          errors: addressResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await createOrder(
      session.user.id,
      addressResult.data
    );

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderNumber: result.orderNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "CART_EMPTY") {
      return NextResponse.json(
        { message: "Your cart is empty" },
        { status: 400 }
      );
    }

    if (message === "PRODUCT_UNAVAILABLE") {
      return NextResponse.json(
        { message: "One of the products is unavailable" },
        { status: 400 }
      );
    }

    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      const [, productName, stock] = message.split(":");

      return NextResponse.json(
        {
          message: `${productName} has only ${stock} items available`,
        },
        { status: 400 }
      );
    }

    console.error("Place order error:", error);

    return NextResponse.json(
      { message: "Failed to place order" },
      { status: 500 }
    );
  }
}

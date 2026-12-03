
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import { shippingAddressSchema } from "@/lib/validations";

import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { message: "Please log in to place an order" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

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

    await connectToDatabase();

    const databaseCart = await Cart.findOne({
      user: session.user.id,
    }).lean();

    if (!databaseCart || databaseCart.items.length === 0) {
      return NextResponse.json(
        { message: "Your cart is empty" },
        { status: 400 }
      );
    }

    const orderItems: {
      product: string;
      name: string;
      image: string;
      price: number;
      variant: string;
      quantity: number;
    }[] = [];

    let subtotal = 0;

    for (const cartItem of databaseCart.items) {
      const product = await Product.findOne({
        _id: cartItem.product,
        isActive: true,
      }).lean();

      if (!product) {
        return NextResponse.json(
          { message: "One of the products is unavailable" },
          { status: 400 }
        );
      }

      if (product.stock < cartItem.quantity) {
        return NextResponse.json(
          {
            message: `${product.name} has only ${product.stock} items available`,
          },
          { status: 400 }
        );
      }

      const itemTotal = product.price * cartItem.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id.toString(),
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        variant: cartItem.variant,
        quantity: cartItem.quantity,
      });
    }

    const shippingFee = 0;
    const total = subtotal + shippingFee;

    const orderNumber = `ORD-${Date.now()}-${Math.floor(
      Math.random() * 1000
    )}`;

    const mongoSession = await mongoose.startSession();

    try {
      await mongoSession.withTransaction(async () => {
        // Reduce stock safely.
        for (const item of orderItems) {
          const stockUpdate = await Product.updateOne(
            {
              _id: item.product,
              stock: { $gte: item.quantity },
              isActive: true,
            },
            {
              $inc: { stock: -item.quantity },
            },
            { session: mongoSession }
          );

          if (stockUpdate.modifiedCount !== 1) {
            throw new Error(
              `Insufficient stock for ${item.name}. Please try again.`
            );
          }
        }

        // Create order with PENDING status.
        await Order.create(
          [
            {
              orderNumber,
              user: session.user.id,
              items: orderItems,
              shippingAddress: addressResult.data,
              subtotal,
              shippingFee,
              total,
              paymentMethod: "COD",
              status: "PENDING",
              statusHistory: [
                {
                  status: "PENDING",
                  changedBy: session.user.id,
                  role: session.user.role,
                  note: "Order placed successfully",
                  changedAt: new Date(),
                },
              ],
            },
          ],
          { session: mongoSession }
        );

        // Clear database cart after successful order creation.
        await Cart.deleteOne(
          { user: session.user.id },
          { session: mongoSession }
        );
      });
    } finally {
      await mongoSession.endSession();
    }

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Place order error:", error);

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Failed to place order",
      },
      { status: 500 }
    );
  }
}


"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";

import authOptions from "@/lib/authOptions";
import { shippingAddressSchema } from "@/lib/validations";
import { createOrder } from "@/lib/services/order.service";

type PlaceOrderResult =
  | {
      success: true;
      orderId: string;
      orderNumber: string;
    }
  | {
      success: false;
      message: string;
    };

export async function placeOrderAction(
  input: unknown
): Promise<PlaceOrderResult> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return {
      success: false,
      message: "Please log in to place an order.",
    };
  }

  const validation = shippingAddressSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message: "Please enter valid shipping details.",
    };
  }

  try {
    const result = await createOrder(
      session.user.id,
      validation.data
    );

    revalidatePath("/orders");
    revalidatePath("/admin/orders");

    return {
      success: true,
      orderId: result.orderId,
      orderNumber: result.orderNumber,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (message === "CART_EMPTY") {
      return {
        success: false,
        message: "Your cart is empty.",
      };
    }

    if (message === "PRODUCT_UNAVAILABLE") {
      return {
        success: false,
        message: "One of the products is unavailable.",
      };
    }

    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      const [, productName, stock] = message.split(":");

      return {
        success: false,
        message: `${productName} has only ${stock} items available.`,
      };
    }

    console.error("Place order action error:", error);

    return {
      success: false,
      message: "Failed to place order. Please try again.",
    };
  }
}

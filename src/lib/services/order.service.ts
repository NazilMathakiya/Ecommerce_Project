
import mongoose from "mongoose";

import connectToDatabase from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";

import {
  canTransitionOrder,
  normalizeOrderStatus,
  type OrderStatus,
  type OrderRole,
} from "@/lib/order-status";

type ShippingAddress = {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type OrderItem = {
  product: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
};

export async function createOrder(
  userId: string,
  shippingAddress: ShippingAddress
) {
  await connectToDatabase();

  const databaseCart = await Cart.findOne({ user: userId }).lean();

  if (!databaseCart || databaseCart.items.length === 0) {
    throw new Error("CART_EMPTY");
  }

  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  for (const cartItem of databaseCart.items) {
    const product = await Product.findOne({
      _id: cartItem.product,
      isActive: true,
    }).lean();

    if (!product) {
      throw new Error("PRODUCT_UNAVAILABLE");
    }

    if (product.stock < cartItem.quantity) {
      throw new Error(
        `INSUFFICIENT_STOCK:${product.name}:${product.stock}`
      );
    }

    subtotal += product.price * cartItem.quantity;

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

  let orderId = "";

  try {
    await mongoSession.withTransaction(async () => {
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
            `INSUFFICIENT_STOCK:${item.name}:0`
          );
        }
      }

      const createdOrders = await Order.create(
        [
          {
            orderNumber,
            user: userId,
            items: orderItems,
            shippingAddress,
            subtotal,
            shippingFee,
            total,
            paymentMethod: "COD",
            status: "PENDING",
            statusHistory: [
              {
                status: "PENDING",
                changedBy: userId,
                role: "USER",
                note: "Order placed successfully",
                changedAt: new Date(),
              },
            ],
          },
        ],
        { session: mongoSession }
      );

      orderId = createdOrders[0]._id.toString();

      await Cart.deleteOne(
        { user: userId },
        { session: mongoSession }
      );
    });
  } finally {
    await mongoSession.endSession();
  }

  return { orderId, orderNumber };
}

export async function updateOrderStatus(params: {
  orderId: string;
  userId: string;
  role: OrderRole;
  newStatus: OrderStatus;
  reason: string;
}) {
  await connectToDatabase();

  const { orderId, userId, role, newStatus, reason } = params;

  const mongoSession = await mongoose.startSession();

  let updatedOrder: unknown = null;

  try {
    await mongoSession.withTransaction(async () => {
      const order = await Order.findById(orderId).session(mongoSession);

      if (!order) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (role === "USER" && String(order.user) !== userId) {
        throw new Error("ORDER_FORBIDDEN");
      }

      const currentStatus = normalizeOrderStatus(order.status);

      if (
        !currentStatus ||
        !canTransitionOrder(order.status, newStatus, role)
      ) {
        throw new Error("INVALID_TRANSITION");
      }

      if (newStatus === "RETURN_REQUESTED") {
        if (!order.deliveredAt) {
          throw new Error("RETURN_WINDOW_EXPIRED");
        }

        const sevenDays = 7 * 24 * 60 * 60 * 1000;

        if (Date.now() - order.deliveredAt.getTime() > sevenDays) {
          throw new Error("RETURN_WINDOW_EXPIRED");
        }
      }

      if (["CANCELLED", "REJECTED", "RETURNED"].includes(newStatus)) {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session: mongoSession }
          );
        }
      }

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
        changedBy: new mongoose.Types.ObjectId(userId),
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

  return updatedOrder;
}

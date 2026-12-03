
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type OrderItem = {
  name: string;
  image: string;
  price: number;
  quantity: number;
  variant: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal?: number;
  shippingFee?: number;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "PLACED":
      return "bg-blue-100 text-blue-700";
    case "CONFIRMED":
      return "bg-indigo-100 text-indigo-700";
    case "SHIPPED":
      return "bg-purple-100 text-purple-700";
    case "DELIVERED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch("/api/orders/my-orders");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading your orders...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-16">
        <div className="max-w-3xl mx-auto rounded-xl bg-white border border-gray-200 p-10 text-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Unable to Load Orders
          </h1>
          <p className="mt-3 text-red-600">{error}</p>
          <Link
            href="/login"
            className="inline-block mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Go to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">

        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">
            Your Account
          </p>
          <h1 className="mt-2 text-3xl font-bold text-gray-800">
            My Orders
          </h1>
          <p className="mt-2 text-gray-500">
            Track and manage your recent purchases.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-gray-800">
                Order History
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {orders.length} {orders.length === 1 ? "order" : "orders"} placed
              </p>
            </div>

            <Link
              href="/products"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
              📦
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-800">
              No Orders Yet
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              You have not placed any orders yet.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-gray-200 bg-gray-50 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Order Number
                    </p>
                    <h2 className="mt-1 font-bold text-gray-800">
                      {order.orderNumber}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>

                    <div>
                      <p className="text-xs text-gray-500">Order Total</p>
                      <p className="text-xl font-bold text-blue-600">
                        ₹{order.total.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="mb-4 text-sm font-semibold text-gray-800">
                    Items Ordered ({order.items.length})
                  </h3>

                  <div className="space-y-4">
                    {order.items.map((item, index) => (
                      <div
                        key={`${order._id}-${index}`}
                        className="flex flex-col justify-between gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                            {item.image &&
                            (item.image.startsWith("http") ||
                              item.image.startsWith("/")) ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="text-2xl">
                                {item.image || "📦"}
                              </span>
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {item.name}
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                              Quantity: {item.quantity}
                            </p>
                            {item.variant && (
                              <p className="mt-1 text-sm text-gray-500">
                                Variant: {item.variant}
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="font-semibold text-gray-800">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 bg-gray-50 p-5">
                  <div className="ml-auto max-w-sm space-y-3 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>
                        ₹{(order.subtotal ?? order.total).toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span>Shipping</span>
                      <span>
                        {order.shippingFee === 0
                          ? "Free"
                          : `₹${(order.shippingFee ?? 0).toLocaleString("en-IN")}`}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-800">
                      <span>Total</span>
                      <span className="text-blue-600">
                        ₹{order.total.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex justify-between pt-2 text-gray-600">
                      <span>Payment Method</span>
                      <span className="font-medium text-gray-800">
                        {order.paymentMethod}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

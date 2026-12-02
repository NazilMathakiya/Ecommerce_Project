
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
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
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

        setOrders(data.orders);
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
    return <p className="py-20 text-center">Loading your orders...</p>;
  }

  if (error) {
    return (
      <main className="px-6 py-20 text-center">
        <p className="text-red-600">{error}</p>
        <Link href="/login" className="mt-4 inline-block text-blue-600 underline">
          Go to Login
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border p-10 text-center">
          <h2 className="mb-3 text-xl font-semibold">
            No orders found
          </h2>
          <p className="mb-5 text-gray-600">
            You have not placed any orders yet.
          </p>
          <Link
            href="/products"
            className="rounded-lg bg-black px-6 py-3 text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="rounded-xl border p-6">
              <div className="mb-5 flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="font-bold">{order.orderNumber}</h2>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-green-700">
                    {order.status}
                  </p>
                  <p className="font-bold">₹{order.total}</p>
                </div>
              </div>

              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${order._id}-${index}`}
                    className="flex justify-between gap-4 border-t pt-4"
                  >
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Quantity: {item.quantity}
                        {item.variant && ` | ${item.variant}`}
                      </p>
                    </div>

                    <p className="font-medium">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t pt-4 text-sm text-gray-600">
                Payment Method: {order.paymentMethod}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

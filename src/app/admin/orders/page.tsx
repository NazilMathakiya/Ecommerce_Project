
"use client";

import { useEffect, useState } from "react";

type Order = {
  _id: string;
  orderNumber: string;
  user: {
    name: string;
    email: string;
  } | null;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
};

const nextStatuses: Record<string, string[]> = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function fetchOrders() {
    try {
      const response = await fetch("/api/admin/orders");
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

  useEffect(() => {
    fetchOrders();
  }, []);

  async function updateStatus(orderId: string, status: string) {
    const confirmed = window.confirm(
      `Are you sure you want to change this order to ${status}?`
    );

    if (!confirmed) return;

    setUpdatingId(orderId);
    setError("");

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      await fetchOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setUpdatingId("");
    }
  }

  if (loading) {
    return <p className="py-20 text-center">Loading orders...</p>;
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">Admin - Manage Orders</h1>

      {error && (
        <p className="mb-5 rounded-lg bg-red-100 p-3 text-red-700">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p className="rounded-lg border p-8 text-center">
          No orders found.
        </p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order._id} className="rounded-xl border p-6">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <h2 className="font-bold">{order.orderNumber}</h2>
                  <p className="text-sm text-gray-500">
                    {order.user?.name || "Unknown customer"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.user?.email || "No email"}
                  </p>
                </div>

                <div>
                  <p className="font-bold">₹{order.total}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t pt-4">
                <div>
                  <p className="text-sm text-gray-500">Current Status</p>
                  <p className="font-semibold">{order.status}</p>
                  <p className="text-sm text-gray-500">
                    Payment: {order.paymentMethod}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {nextStatuses[order.status]?.map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(order._id, status)}
                      disabled={updatingId === order._id}
                      className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50"
                    >
                      {updatingId === order._id
                        ? "Updating..."
                        : status}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

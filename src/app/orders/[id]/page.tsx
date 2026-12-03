
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type OrderItem = {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  variant: string;
};

type StatusHistory = {
  status: string;
  note: string;
  role: string;
  changedAt: string;
  changedBy: {
    name: string;
    email: string;
  } | null;
};

type ShippingAddress = {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  status: string;
  statusHistory: StatusHistory[];
  deliveredAt?: string | null;
  createdAt: string;
};

function getStatusLabel(status: string) {
  return (status === "PLACED" ? "PENDING" : status).replaceAll("_", " ");
}

function getStatusStyle(status: string) {
  switch (status) {
    case "PENDING":
    case "PLACED":
      return "bg-blue-100 text-blue-700";
    case "CONFIRMED":
      return "bg-indigo-100 text-indigo-700";
    case "SHIPPED":
      return "bg-amber-100 text-amber-700";
    case "DELIVERED":
    case "RETURNED":
      return "bg-green-100 text-green-700";
    case "RETURN_REQUESTED":
      return "bg-orange-100 text-orange-700";
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrderDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await fetch(`/api/orders/${id}/details`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch order");
        }

        setOrder(data.order);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchOrder();
    }
  }, [id]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-gray-600">Loading order details...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-xl font-bold text-gray-800">
            Unable to Load Order
          </h1>

          <p className="mt-3 text-sm text-red-600">
            {error || "Order not found"}
          </p>

          <Link
            href="/orders"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">

        <Link
          href="/orders"
          className="inline-flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-800"
        >
          ← Back to My Orders
        </Link>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-gray-500">Order Number</p>

              <h1 className="mt-1 text-2xl font-bold text-gray-900">
                {order.orderNumber}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                order.status
              )}`}
            >
              {getStatusLabel(order.status)}
            </span>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Order Status History
          </h2>

          {order.statusHistory?.length ? (
            <div className="mt-6 space-y-6">
              {order.statusHistory.map((history, index) => (
                <div key={`${history.status}-${index}`} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                      ✓
                    </div>

                    {index !== order.statusHistory.length - 1 && (
                      <div className="mt-2 h-full min-h-8 w-0.5 bg-gray-200" />
                    )}
                  </div>

                  <div className="flex-1 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-gray-800">
                        {getStatusLabel(history.status)}
                      </span>

                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusStyle(
                          history.status
                        )}`}
                      >
                        {history.role || "SYSTEM"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-600">
                      {history.note || "Order status updated"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(history.changedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">
              No status history available.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Ordered Products
          </h2>

          <div className="mt-5 divide-y divide-gray-100">
            {order.items.map((item, index) => (
              <div
                key={`${item.product}-${index}`}
                className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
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
                    <h3 className="font-semibold text-gray-800">
                      {item.name}
                    </h3>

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

                <p className="font-bold text-gray-800">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Shipping Address
            </h2>

            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <p className="font-semibold text-gray-800">
                {order.shippingAddress.name}
              </p>

              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city},{" "}
                {order.shippingAddress.state} -{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900">
              Payment Summary
            </h2>

            <div className="mt-4 space-y-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>
                  ₹{order.subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping Fee</span>
                <span>
                  {order.shippingFee === 0
                    ? "Free"
                    : `₹${order.shippingFee.toLocaleString("en-IN")}`}
                </span>
              </div>

              <div className="flex justify-between border-t border-gray-200 pt-4 text-base font-bold text-gray-900">
                <span>Total</span>
                <span className="text-indigo-600">
                  ₹{order.total.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between pt-2 text-gray-600">
                <span>Payment Method</span>
                <span className="font-semibold text-gray-800">
                  {order.paymentMethod}
                </span>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

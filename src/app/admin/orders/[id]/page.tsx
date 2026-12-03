"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Order = {
  _id: string;
  orderNumber: string;
  user: {
    name: string;
    email: string;
  } | null;
  items: {
    product: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
    variant: string;
  }[];
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  status: string;
  statusHistory: {
    status: string;
    changedBy: {
      name: string;
      email: string;
    } | null;
    role: string;
    note: string;
    changedAt: string;
  }[];
  deliveredAt?: string | null;
  createdAt: string;
};

function formatStatus(status: string) {
  return (status === "PLACED" ? "PENDING" : status).replaceAll("_", " ");
}

function statusStyle(status: string) {
  switch (status) {
    case "PENDING":
    case "PLACED":
      return "bg-blue-50 text-blue-700";
    case "CONFIRMED":
      return "bg-indigo-50 text-indigo-700";
    case "SHIPPED":
      return "bg-amber-50 text-amber-700";
    case "DELIVERED":
    case "RETURNED":
      return "bg-emerald-50 text-emerald-700";
    case "RETURN_REQUESTED":
      return "bg-orange-50 text-orange-700";
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return "bg-red-50 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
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

export default function AdminOrderDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await fetch(`/api/admin/orders/${id}`, {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load order");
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

    if (id) fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <div className="mx-auto max-w-6xl animate-pulse space-y-5">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-40 rounded-2xl bg-slate-200" />
          <div className="h-64 rounded-2xl bg-slate-200" />
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-slate-50 p-8">
        <div className="mx-auto max-w-6xl rounded-2xl border border-red-200 bg-white p-8">
          <p className="text-red-600">
            {error || "Order not found"}
          </p>
          <Link
            href="/admin/orders"
            className="mt-5 inline-block text-sm font-semibold text-indigo-600"
          >
            ← Back to orders
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <Link
            href="/admin/orders"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
          >
            ← Back to orders
          </Link>

          <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-slate-500">Order details</p>
              <h1 className="mt-1 text-3xl font-bold">
                {order.orderNumber}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-semibold ${statusStyle(
                order.status
              )}`}
            >
              {formatStatus(order.status)}
            </span>
          </div>
        </div>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold">Ordered products</h2>

              <div className="mt-5 divide-y divide-slate-100">
                {order.items.map((item, index) => (
                  <div
                    key={`${item.product}-${index}`}
                    className="flex gap-4 py-4"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-20 w-20 rounded-xl border border-slate-100 object-cover"
                      />
                    ) : (
                      <div className="h-20 w-20 rounded-xl bg-slate-100" />
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      {item.variant && (
                        <p className="mt-1 text-sm text-slate-500">
                          Variant: {item.variant}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-slate-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="whitespace-nowrap text-sm font-bold">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold">Shipping address</h2>

              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">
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

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold">Order status timeline</h2>

              {order.statusHistory?.length ? (
                <div className="mt-6 space-y-6">
                  {order.statusHistory.map((entry, index) => (
                    <div key={`${entry.status}-${index}`} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <span className="h-3 w-3 rounded-full bg-indigo-600" />
                        {index !== order.statusHistory.length - 1 && (
                          <span className="mt-2 h-full min-h-10 w-px bg-slate-200" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pb-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                              entry.status
                            )}`}
                          >
                            {formatStatus(entry.status)}
                          </span>
                          {entry.role && (
                            <span className="text-xs text-slate-400">
                              {entry.role}
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                          {formatDate(entry.changedAt)}
                        </p>

                        {entry.changedBy && (
                          <p className="mt-1 text-sm text-slate-600">
                            By {entry.changedBy.name || entry.changedBy.email}
                          </p>
                        )}

                        {entry.note && (
                          <p className="mt-1 text-sm text-slate-600">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-500">
                  No status history available.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold">Customer</h2>
              <p className="mt-4 font-semibold">
                {order.user?.name || "Unknown customer"}
              </p>
              <p className="mt-1 break-all text-sm text-slate-500">
                {order.user?.email || "No email"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-bold">Payment summary</h2>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Shipping</span>
                  <span>₹{order.shippingFee.toLocaleString("en-IN")}</span>
                </div>
                <div className="border-t border-slate-100 pt-3">
                  <div className="flex justify-between text-base font-bold">
                    <span>Total</span>
                    <span>₹{order.total.toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <div className="flex justify-between pt-2 text-slate-500">
                  <span>Payment method</span>
                  <span className="font-semibold text-slate-800">
                    {order.paymentMethod}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
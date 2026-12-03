
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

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

const statusActions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  PLACED: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  RETURNED: [],
  RETURN_REJECTED: [],
};

const statuses = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

function getStatusStyle(status: string) {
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

function getStatusLabel(status: string) {
  return (status === "PLACED" ? "PENDING" : status).replaceAll("_", " ");
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("PENDING");
  const [page, setPage] = useState(1);

  const pageSize = 10;

  async function fetchOrders() {
    try {
      const response = await fetch("/api/admin/orders", {
        cache: "no-store",
      });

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

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return orders.filter((order) => {
      const normalizedStatus =
        order.status === "PLACED" ? "PENDING" : order.status;

      const matchesStatus =
        statusFilter === "ALL" || normalizedStatus === statusFilter;

      const matchesSearch =
        !searchText ||
        order.orderNumber.toLowerCase().includes(searchText) ||
        order.user?.name?.toLowerCase().includes(searchText) ||
        order.user?.email?.toLowerCase().includes(searchText);

      return matchesStatus && matchesSearch;
    });
  }, [orders, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / pageSize)
  );

  const paginatedOrders = filteredOrders.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  async function updateStatus(orderId: string, status: string) {
    const needsReason = [
      "REJECTED",
      "CANCELLED",
      "RETURNED",
      "RETURN_REJECTED",
    ].includes(status);

    let reason = "";

    if (needsReason) {
      const enteredReason = window.prompt(
        `Enter the reason for ${status.replaceAll("_", " ").toLowerCase()}:`
      );

      if (enteredReason === null) return;

      reason = enteredReason.trim();

      if (reason.length < 3) {
        setError("Please enter a reason of at least 3 characters.");
        return;
      }
    } else {
      const confirmed = window.confirm(
        `Are you sure you want to change this order to ${status.replaceAll("_", " ")}?`
      );

      if (!confirmed) return;
    }

    setUpdatingId(orderId);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
          ...(reason ? { reason } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      setMessage(`Order status updated to ${status.replaceAll("_", " ")}.`);
      await fetchOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setUpdatingId("");
    }
  }

  const pendingCount = orders.filter(
    (order) => ["PENDING", "PLACED"].includes(order.status)
  ).length;

  const confirmedCount = orders.filter(
    (order) => order.status === "CONFIRMED"
  ).length;

  const shippedCount = orders.filter(
    (order) => order.status === "SHIPPED"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <span>Admin</span>
              <span className="text-slate-300">/</span>
              <span>Orders</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Orders
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Review customer orders and manage their delivery status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError("");
              fetchOrders();
            }}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            ↻ Refresh orders
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {message}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total orders"
            value={orders.length}
            detail="All customer orders"
            icon="▤"
          />
          <StatCard
            label="Pending"
            value={pendingCount}
            detail="Awaiting confirmation"
            icon="◷"
          />
          <StatCard
            label="Confirmed"
            value={confirmedCount}
            detail="Confirmed orders"
            icon="✓"
          />
          <StatCard
            label="Shipped"
            value={shippedCount}
            detail={`${deliveredCount} delivered orders`}
            icon="↗"
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Order Management
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search orders and manage their status.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              {filteredOrders.length} orders
            </span>
          </div>

          <div className="grid gap-3 border-b border-slate-100 p-5 sm:grid-cols-2">
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search order number, customer or email..."
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL" ? "All statuses" : getStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                ▤
              </div>
              <h3 className="font-semibold text-slate-800">
                No orders found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4">Order</th>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Payment</th>
                      <th className="px-6 py-4">Total</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {paginatedOrders.map((order) => {
                      const currentStatus =
                        order.status === "PLACED" ? "PENDING" : order.status;

                      const availableStatuses =
                        statusActions[currentStatus] || [];

                      return (
                        <tr
                          key={order._id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-5">
                            <p className="text-sm font-bold text-slate-800">
                              {order.orderNumber}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ID: {order._id.slice(-8)}
                            </p>
                          </td>

                          <td className="px-6 py-5">
                            <p className="text-sm font-semibold text-slate-800">
                              {order.user?.name || "Unknown customer"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {order.user?.email || "No email"}
                            </p>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-600">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </td>

                          <td className="px-6 py-5">
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                              {order.paymentMethod}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-sm font-bold text-slate-800">
                            ₹{order.total.toLocaleString("en-IN")}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                                currentStatus
                              )}`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {getStatusLabel(currentStatus)}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex flex-wrap justify-end gap-2">
                              <Link
                                href={`/admin/orders/${order._id}`}
                                className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                              >
                                View Details
                              </Link>

                              {availableStatuses.map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() =>
                                    updateStatus(order._id, status)
                                  }
                                  disabled={updatingId === order._id}
                                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                    ["CANCELLED", "REJECTED", "RETURN_REJECTED"].includes(status)
                                      ? "border-red-200 text-red-600 hover:bg-red-50"
                                      : status === "RETURNED"
                                      ? "border-orange-200 text-orange-600 hover:bg-orange-50"
                                      : "border-slate-200 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                                  }`}
                                >
                                  {updatingId === order._id
                                    ? "Updating..."
                                    : getStatusLabel(status)}
                                </button>
                              ))}

                              {availableStatuses.length === 0 && (
                                <span className="text-xs text-slate-400">
                                  No actions
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Showing {(page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, filteredOrders.length)} of{" "}
                  {filteredOrders.length}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    disabled={page === 1}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="px-2 text-sm text-slate-600">
                    {page} / {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                    disabled={page === totalPages}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Order Management
        </p>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-600">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

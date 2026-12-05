
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type RevenueData = {
  sales: number;
  refunds: number;
  netRevenue: number;
};

type DashboardData = {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    confirmedOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
    cancelledOrRejectedOrders: number;
    returnRequestsWaiting: number;
    totalProducts: number;
    activeProducts: number;
    totalCustomers: number;
    lowStockCount: number;
  };
  revenue: RevenueData;
  monthlyRevenue: RevenueData;
  periodRevenue: {
    today: RevenueData;
    yesterday: RevenueData;
    thisWeek: RevenueData;
    lastWeek: RevenueData;
  };
  lowStockProducts: {
    _id: string;
    name: string;
    stock: number;
    price: number;
  }[];
  recentOrders: {
    _id: string;
    orderNumber: string;
    total: number;
    status: string;
    createdAt: string;
    user: {
      name: string;
      email: string;
    } | null;
  }[];
};

const adminSections = [
  {
    title: "Manage Products",
    description:
      "Add new products, update product information, manage pricing and monitor inventory.",
    href: "/admin/products",
    icon: "▦",
    action: "View products",
    tag: "Inventory",
  },
  {
    title: "Manage Orders",
    description:
      "Review customer orders, track order progress and update delivery statuses.",
    href: "/admin/orders",
    icon: "▤",
    action: "View orders",
    tag: "Sales",
  },
  {
    title: "Revenue Dashboard",
    description:
      "Monitor store revenue, understand sales performance and review financial activity.",
    href: "/admin/revenue",
    icon: "↗",
    action: "View revenue",
    tag: "Analytics",
  },
];

function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "PENDING":
    case "PLACED":
      return "bg-blue-100 text-blue-700";
    case "CONFIRMED":
      return "bg-indigo-100 text-indigo-700";
    case "SHIPPED":
      return "bg-purple-100 text-purple-700";
    case "DELIVERED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
    case "REJECTED":
      return "bg-red-100 text-red-700";
    case "RETURN_REQUESTED":
      return "bg-orange-100 text-orange-700";
    case "RETURNED":
      return "bg-green-100 text-green-700";
    case "RETURN_REJECTED":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-2 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function RevenuePeriodCard({
  title,
  revenue,
}: {
  title: string;
  revenue: RevenueData;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>

      <p className="mt-3 text-2xl font-bold text-slate-900">
        {formatCurrency(revenue.netRevenue)}
      </p>

      <p className="mt-1 text-xs text-slate-400">Net Revenue</p>

      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Sales</span>
          <span className="font-semibold text-slate-800">
            {formatCurrency(revenue.sales)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-slate-500">Refunds</span>
          <span className="font-semibold text-red-600">
            {formatCurrency(revenue.refunds)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/dashboard", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load dashboard");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-indigo-600 p-7 text-white shadow-sm sm:p-9">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-50">
              SHOPEASE ADMINISTRATION
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome to your dashboard
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Manage your ecommerce store from one place. Access products,
              orders and revenue tools using the sections below.
            </p>

            <Link
              href="/admin/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Manage your store →
            </Link>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Dashboard statistics */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Store Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Live statistics from your store.
              </p>
            </div>

            <button
              type="button"
              onClick={fetchDashboard}
              disabled={loading}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Loading..." : "↻ Refresh"}
            </button>
          </div>

          {loading && !data ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : data ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  title="Total Orders"
                  value={data.stats.totalOrders.toLocaleString("en-IN")}
                  description="All orders received"
                />

                <StatCard
                  title="Pending Orders"
                  value={data.stats.pendingOrders.toLocaleString("en-IN")}
                  description="Orders awaiting confirmation"
                />

                <StatCard
                  title="Total Products"
                  value={data.stats.totalProducts.toLocaleString("en-IN")}
                  description={`${data.stats.activeProducts} active products`}
                />

                <StatCard
                  title="Total Customers"
                  value={data.stats.totalCustomers.toLocaleString("en-IN")}
                  description="Registered customer accounts"
                />

                <StatCard
                  title="Confirmed Orders"
                  value={data.stats.confirmedOrders.toLocaleString("en-IN")}
                  description="Orders confirmed by admin"
                />

                <StatCard
                  title="Shipped Orders"
                  value={data.stats.shippedOrders.toLocaleString("en-IN")}
                  description="Orders currently shipped"
                />

                <StatCard
                  title="Delivered Orders"
                  value={data.stats.deliveredOrders.toLocaleString("en-IN")}
                  description="Successfully delivered orders"
                />

                <StatCard
                  title="Cancelled / Rejected Orders"
                  value={data.stats.cancelledOrRejectedOrders.toLocaleString(
                    "en-IN"
                  )}
                  description="Orders cancelled or rejected"
                />

                <StatCard
                  title="Return Requests Waiting"
                  value={data.stats.returnRequestsWaiting.toLocaleString(
                    "en-IN"
                  )}
                  description="Return requests awaiting admin action"
                />

                <StatCard
                  title="Low Stock Products"
                  value={data.stats.lowStockCount.toLocaleString("en-IN")}
                  description="Products with 5 or fewer units"
                />
              </div>

              {/* Revenue overview */}
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    Total Net Revenue
                  </p>
                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {formatCurrency(data.revenue.netRevenue)}
                  </p>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Sales</span>
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(data.revenue.sales)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Total Refunds</span>
                      <span className="font-semibold text-red-600">
                        {formatCurrency(data.revenue.refunds)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">
                    This Month's Net Revenue
                  </p>
                  <p className="mt-3 text-3xl font-bold text-slate-900">
                    {formatCurrency(data.monthlyRevenue.netRevenue)}
                  </p>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Monthly Sales</span>
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(data.monthlyRevenue.sales)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Monthly Refunds</span>
                      <span className="font-semibold text-red-600">
                        {formatCurrency(data.monthlyRevenue.refunds)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Revenue by period */}
              <section className="mt-8">
                <div className="mb-5">
                  <h2 className="text-xl font-bold text-slate-900">
                    Revenue by Period
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Compare sales, refunds and net revenue across different
                    time periods.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <RevenuePeriodCard
                    title="Today"
                    revenue={data.periodRevenue.today}
                  />

                  <RevenuePeriodCard
                    title="Yesterday"
                    revenue={data.periodRevenue.yesterday}
                  />

                  <RevenuePeriodCard
                    title="This Week"
                    revenue={data.periodRevenue.thisWeek}
                  />

                  <RevenuePeriodCard
                    title="Last Week"
                    revenue={data.periodRevenue.lastWeek}
                  />
                </div>
              </section>

              {/* Recent orders */}
              <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Recent Orders
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Latest customer orders.
                    </p>
                  </div>

                  <Link
                    href="/admin/orders"
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    View all →
                  </Link>
                </div>

                {data.recentOrders.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-slate-500">
                    No orders found.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left">
                      <thead className="bg-slate-50">
                        <tr className="text-xs uppercase tracking-wide text-slate-500">
                          <th className="px-6 py-4">Order Number</th>
                          <th className="px-6 py-4">Customer</th>
                          <th className="px-6 py-4">Total</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Date</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {data.recentOrders.map((order) => (
                          <tr key={order._id}>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                              {order.orderNumber}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                              {order.user?.name || order.user?.email || "Unknown"}
                            </td>
                            <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                              {formatCurrency(order.total)}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(order.status)}`}
                              >
                                {order.status.replaceAll("_", " ")}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-500">
                              {new Date(order.createdAt).toLocaleDateString("en-IN")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {/* Low stock products */}
              <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Low Stock Products
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Active products with 5 or fewer units remaining.
                    </p>
                  </div>

                  <Link
                    href="/admin/products"
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Manage products →
                  </Link>
                </div>

                {data.lowStockProducts.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-slate-500">
                    No low-stock products.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {data.lowStockProducts.map((product) => (
                      <div
                        key={product._id}
                        className="flex items-center justify-between gap-4 px-6 py-4"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Price: {formatCurrency(product.price)}
                          </p>
                        </div>

                        <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                          {product.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </section>

        {/* Store management */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Store Management
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a section to manage your store.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {adminSections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="group flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl font-semibold text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    {section.icon}
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    {section.tag}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {section.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                  {section.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm font-semibold text-indigo-600">
                    {section.action}
                  </span>
                  <span className="text-lg text-indigo-600 transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Store Management
        </p>
      </div>
    </main>
  );
}

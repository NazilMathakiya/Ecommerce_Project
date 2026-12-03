
"use client";

import { useEffect, useState } from "react";

type RevenueEntry = {
  _id: string;
  type: "SALE" | "REFUND";
  amount: number;
  order: {
    orderNumber: string;
  } | null;
  createdAt: string;
};

type RevenueData = {
  summary: {
    totalSales: number;
    totalRefunds: number;
    netRevenue: number;
  };
  entries: RevenueEntry[];
};

function formatCurrency(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function AdminRevenuePage() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchRevenue() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/revenue", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch revenue");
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
    fetchRevenue();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <span>Admin</span>
              <span className="text-slate-300">/</span>
              <span>Revenue</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Revenue
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track store sales, refunds and overall revenue.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchRevenue}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            ↻ Refresh revenue
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        {loading && !data ? (
          <div className="grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : data ? (
          <>
            <section className="grid gap-4 md:grid-cols-3">
              <StatCard
                label="Total Sales"
                value={formatCurrency(data.summary.totalSales)}
                detail="Total successful sales"
                icon="₹"
              />

              <StatCard
                label="Total Refunds"
                value={formatCurrency(data.summary.totalRefunds)}
                detail="Amount refunded to customers"
                icon="↩"
              />

              <StatCard
                label="Net Revenue"
                value={formatCurrency(data.summary.netRevenue)}
                detail="Sales after refunds"
                icon="↗"
              />
            </section>

            {/* Revenue History */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Revenue History
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    All recorded sales and refund transactions.
                  </p>
                </div>

                <span className="w-fit rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                  {data.entries.length} transactions
                </span>
              </div>

              {data.entries.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                    ₹
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    No revenue entries found
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Sales and refunds will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4">Order</th>
                        <th className="px-6 py-4">Transaction Type</th>
                        <th className="px-6 py-4">Amount</th>
                        <th className="px-6 py-4">Date</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {data.entries.map((entry) => (
                        <tr
                          key={entry._id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                            {entry.order?.orderNumber || "N/A"}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                entry.type === "SALE"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {entry.type}
                            </span>
                          </td>

                          <td
                            className={`px-6 py-5 text-sm font-bold ${
                              entry.type === "REFUND"
                                ? "text-red-600"
                                : "text-slate-800"
                            }`}
                          >
                            {entry.type === "REFUND" ? "-" : "+"}
                            {formatCurrency(Math.abs(entry.amount))}
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-600">
                            {new Date(entry.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Revenue Management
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
  value: string;
  detail: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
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

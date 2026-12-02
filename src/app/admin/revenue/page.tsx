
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

export default function AdminRevenuePage() {
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRevenue() {
      try {
        const response = await fetch("/api/admin/revenue");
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

    fetchRevenue();
  }, []);

  if (loading) {
    return <p className="py-20 text-center">Loading revenue...</p>;
  }

  if (error) {
    return (
      <main className="px-6 py-20 text-center">
        <p className="text-red-600">{error}</p>
      </main>
    );
  }

  if (!data) return null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Admin - Revenue Dashboard
      </h1>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="rounded-xl border p-6">
          <p className="text-gray-500">Total Sales</p>
          <h2 className="mt-2 text-2xl font-bold">
            ₹{data.summary.totalSales}
          </h2>
        </div>

        <div className="rounded-xl border p-6">
          <p className="text-gray-500">Total Refunds</p>
          <h2 className="mt-2 text-2xl font-bold text-red-600">
            ₹{data.summary.totalRefunds}
          </h2>
        </div>

        <div className="rounded-xl border p-6">
          <p className="text-gray-500">Net Revenue</p>
          <h2 className="mt-2 text-2xl font-bold text-green-700">
            ₹{data.summary.netRevenue}
          </h2>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="mb-5 text-xl font-bold">Revenue History</h2>

        {data.entries.length === 0 ? (
          <p className="rounded-xl border p-6 text-center">
            No revenue entries found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Order</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Date</th>
                </tr>
              </thead>

              <tbody>
                {data.entries.map((entry) => (
                  <tr key={entry._id} className="border-t">
                    <td className="p-4">
                      {entry.order?.orderNumber || "N/A"}
                    </td>
                    <td className="p-4">{entry.type}</td>
                    <td
                      className={`p-4 font-semibold ${
                        entry.type === "REFUND"
                          ? "text-red-600"
                          : "text-green-700"
                      }`}
                    >
                      ₹{entry.amount}
                    </td>
                    <td className="p-4">
                      {new Date(entry.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

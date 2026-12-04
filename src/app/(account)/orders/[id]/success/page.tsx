
import Link from "next/link";
import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import connectToDatabase from "@/lib/mongodb";
import Order from "@/models/Order";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderSuccessPage({
  params,
}: PageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=%2Forders");
  }

  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();

  const order = await Order.findOne({
    _id: id,
    user: session.user.id,
  })
    .select("orderNumber total createdAt")
    .lean();

  if (!order) {
    notFound();
  }

  const orderDate = new Date(order.createdAt).toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
          ✓
        </div>

        <h1 className="mt-6 text-3xl font-bold text-green-700">
          Order Placed Successfully!
        </h1>

        <p className="mt-3 text-gray-600">
          Thank you for shopping with ShopEase. Your order has been
          received.
        </p>

        <div className="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-5 text-left">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-sm text-gray-500">
              Order Number
            </span>
            <span className="font-semibold text-gray-900">
              {order.orderNumber}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2">
            <span className="text-sm text-gray-500">
              Order Date
            </span>
            <span className="text-sm font-medium text-gray-800">
              {orderDate}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-gray-200 pt-4">
            <span className="font-semibold text-gray-700">
              Total Amount
            </span>
            <span className="text-lg font-bold text-blue-600">
              ₹{order.total.toLocaleString("en-IN")}
            </span>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Payment Method: Cash on Delivery
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href={`/orders/${id}`}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            View Order Details
          </Link>

          <Link
            href="/products"
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

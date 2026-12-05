
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type OrderItem = {
  product: string;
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
  deliveredAt?: string;
};

type UserReview = {
  _id: string;
  product: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "PENDING":
    case "PLACED":
      return "bg-blue-100 text-blue-700";
    case "CONFIRMED":
      return "bg-indigo-100 text-indigo-700";
    case "SHIPPED":
      return "bg-purple-100 text-purple-700";
    case "DELIVERED":
    case "RETURNED":
      return "bg-green-100 text-green-700";
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return "bg-red-100 text-red-700";
    case "RETURN_REQUESTED":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getStatusLabel = (status: string) => {
  return status === "PLACED" ? "PENDING" : status.replaceAll("_", " ");
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Record<string, UserReview>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [reviewMessages, setReviewMessages] = useState<Record<string, string>>({});
  const [reviewLoading, setReviewLoading] = useState<Record<string, boolean>>({});

  const [orderLoading, setOrderLoading] = useState<Record<string, boolean>>({});
  const [orderMessages, setOrderMessages] = useState<Record<string, string>>({});

  async function fetchOrders() {
    const response = await fetch("/api/orders/my-orders", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch orders");
    }

    setOrders(data.orders || []);
  }

  async function fetchReviews() {
    const response = await fetch("/api/reviews/my", {
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch reviews");
    }

    const reviewMap: Record<string, UserReview> = {};

    (data.reviews || []).forEach((review: UserReview) => {
      reviewMap[String(review.product)] = review;
    });

    setReviews(reviewMap);
  }

  useEffect(() => {
    async function fetchData() {
      try {
        await Promise.all([fetchOrders(), fetchReviews()]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  async function refreshReviews() {
    await fetchReviews();
  }

  async function handleOrderAction(
    order: Order,
    nextStatus: "CANCELLED" | "RETURN_REQUESTED"
  ) {
    const actionLabel =
      nextStatus === "CANCELLED" ? "cancel this order" : "request a return";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel}?`
    );

    if (!confirmed) return;

    const reason = window.prompt(
      `Enter the reason for ${actionLabel} (minimum 3 characters):`
    );

    if (reason === null) return;

    if (reason.trim().length < 3) {
      setOrderMessages((current) => ({
        ...current,
        [order._id]: "Please enter a reason of at least 3 characters.",
      }));
      return;
    }

    setOrderLoading((current) => ({
      ...current,
      [order._id]: true,
    }));

    setOrderMessages((current) => ({
      ...current,
      [order._id]: "",
    }));

    try {
      const response = await fetch(`/api/orders/${order._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
          reason: reason.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      await fetchOrders();

      setOrderMessages((current) => ({
        ...current,
        [order._id]:
          nextStatus === "CANCELLED"
            ? "Order cancelled successfully."
            : "Return request submitted successfully.",
      }));
    } catch (err) {
      setOrderMessages((current) => ({
        ...current,
        [order._id]:
          err instanceof Error ? err.message : "Something went wrong",
      }));
    } finally {
      setOrderLoading((current) => ({
        ...current,
        [order._id]: false,
      }));
    }
  }

  async function handleReviewSubmit(productId: string) {
    const comment = comments[productId]?.trim() || "";

    if (comment.length < 3) {
      setReviewMessages((current) => ({
        ...current,
        [productId]: "Review must contain at least 3 characters.",
      }));
      return;
    }

    setReviewLoading((current) => ({
      ...current,
      [productId]: true,
    }));

    setReviewMessages((current) => ({
      ...current,
      [productId]: "",
    }));

    try {
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rating: ratings[productId] ?? 5,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setReviewMessages((current) => ({
          ...current,
          [productId]: data.message || "Failed to submit review.",
        }));
        return;
      }

      await refreshReviews();

      setReviewMessages((current) => ({
        ...current,
        [productId]: "Review submitted successfully!",
      }));

      setComments((current) => ({
        ...current,
        [productId]: "",
      }));
    } catch (err) {
      setReviewMessages((current) => ({
        ...current,
        [productId]:
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again.",
      }));
    } finally {
      setReviewLoading((current) => ({
        ...current,
        [productId]: false,
      }));
    }
  }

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
          <p className="text-sm font-medium text-blue-600">Your Account</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-800">My Orders</h1>
          <p className="mt-2 text-gray-500">
            Track and manage your recent purchases.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-gray-800">Order History</h2>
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
            {orders.map((order) => {
              const canCancel = ["PENDING", "PLACED", "CONFIRMED"].includes(
                order.status
              );

              const deliveredDate = order.deliveredAt
                ? new Date(order.deliveredAt)
                : null;

              const canReturn =
                order.status === "DELIVERED" &&
                deliveredDate !== null &&
                Date.now() - deliveredDate.getTime() <=
                  7 * 24 * 60 * 60 * 1000 &&
                Date.now() >= deliveredDate.getTime();

              return (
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

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/orders/${order._id}`}
                        className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                      >
                        View Details
                      </Link>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {getStatusLabel(order.status)}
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
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-gray-800">
                        Items Ordered ({order.items.length})
                      </h3>

                      {canCancel && (
                        <button
                          type="button"
                          disabled={orderLoading[order._id]}
                          onClick={() =>
                            handleOrderAction(order, "CANCELLED")
                          }
                          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {orderLoading[order._id]
                            ? "Processing..."
                            : "Cancel Order"}
                        </button>
                      )}

                      {canReturn && (
                        <button
                          type="button"
                          disabled={orderLoading[order._id]}
                          onClick={() =>
                            handleOrderAction(order, "RETURN_REQUESTED")
                          }
                          className="rounded-lg border border-orange-300 px-4 py-2 text-sm font-semibold text-orange-600 hover:bg-orange-50 disabled:opacity-50"
                        >
                          {orderLoading[order._id]
                            ? "Processing..."
                            : "Request Return"}
                        </button>
                      )}
                    </div>

                    {orderMessages[order._id] && (
                      <p className="mb-4 text-sm text-blue-600">
                        {orderMessages[order._id]}
                      </p>
                    )}

                    <div className="space-y-4">
                      {order.items.map((item, index) => {
                        const review = reviews[String(item.product)];

                        return (
                          <div
                            key={`${order._id}-${index}`}
                            className="flex flex-col gap-4 border-b border-gray-100 pb-4 last:border-0 last:pb-0"
                          >
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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

                            {order.status === "DELIVERED" && (
                              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 sm:max-w-md text-black">
                                {review ? (
                                  <>
                                    <h4 className="font-semibold text-black">
                                      Your Submitted Review
                                    </h4>

                                    <p className="mt-2 text-lg text-yellow-500">
                                      {"★".repeat(review.rating)}
                                      <span className="text-gray-300">
                                        {"★".repeat(5 - review.rating)}
                                      </span>
                                      <span className="ml-2 text-sm text-black">
                                        {review.rating}/5
                                      </span>
                                    </p>

                                    <p className="mt-2 text-sm text-black">
                                      {review.comment}
                                    </p>

                                    <p className="mt-2 text-xs text-gray-700">
                                      Submitted on{" "}
                                      {new Date(review.createdAt).toLocaleDateString("en-IN")}
                                    </p>

                                    {review.isVerifiedPurchase && (
                                      <p className="mt-2 text-xs font-medium text-green-700">
                                        ✓ Verified Purchase
                                      </p>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <h4 className="font-semibold text-black">
                                      Rate this product
                                    </h4>

                                    <div className="mt-3 flex flex-wrap items-center gap-3">
                                      <label
                                        htmlFor={`rating-${order._id}-${index}`}
                                        className="text-sm text-black"
                                      >
                                        Your Rating
                                      </label>

                                      <select
                                        id={`rating-${order._id}-${index}`}
                                        value={ratings[item.product] ?? 5}
                                        onChange={(event) =>
                                          setRatings((current) => ({
                                            ...current,
                                            [item.product]: Number(event.target.value),
                                          }))
                                        }
                                        className="rounded-lg border border-gray-300 bg-white p-2 text-sm text-black"
                                      >
                                        <option value={5}>5 - Excellent</option>
                                        <option value={4}>4 - Very Good</option>
                                        <option value={3}>3 - Good</option>
                                        <option value={2}>2 - Fair</option>
                                        <option value={1}>1 - Poor</option>
                                      </select>
                                    </div>

                                    <textarea
                                      value={comments[item.product] ?? ""}
                                      onChange={(event) =>
                                        setComments((current) => ({
                                          ...current,
                                          [item.product]: event.target.value,
                                        }))
                                      }
                                      placeholder="Share your product experience..."
                                      rows={3}
                                      minLength={3}
                                      className="mt-3 w-full rounded-lg border border-gray-300 bg-white p-3 text-sm text-black placeholder:text-gray-500 outline-none focus:border-blue-600"
                                    />

                                    {reviewMessages[item.product] && (
                                      <p className="mt-2 text-sm text-blue-600">
                                        {reviewMessages[item.product]}
                                      </p>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleReviewSubmit(item.product)
                                      }
                                      disabled={reviewLoading[item.product]}
                                      className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                    >
                                      {reviewLoading[item.product]
                                        ? "Submitting..."
                                        : "Submit Review"}
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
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
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

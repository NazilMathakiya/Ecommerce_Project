
"use client";

import { useEffect, useMemo, useState } from "react";

type Review = {
  _id: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    name?: string;
    email?: string;
  } | null;
  product: {
    _id: string;
    name?: string;
  } | null;
};

const inputClass =
  "rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("ALL");
  const [deletingId, setDeletingId] = useState("");

  async function fetchReviews() {
    try {
      setError("");

      const response = await fetch("/api/admin/reviews", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch reviews");
      }

      setReviews(data.reviews || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReviews();
  }, []);

  async function deleteReview(review: Review) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review? The product rating will also be updated."
    );

    if (!confirmed) return;

    setDeletingId(review._id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/reviews", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reviewId: review._id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete review");
      }

      setMessage("Review deleted successfully.");
      await fetchReviews();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setDeletingId("");
    }
  }

  const filteredReviews = useMemo(() => {
    const term = search.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesSearch =
        !term ||
        review.product?.name?.toLowerCase().includes(term) ||
        review.user?.name?.toLowerCase().includes(term) ||
        review.user?.email?.toLowerCase().includes(term) ||
        review.comment.toLowerCase().includes(term);

      const matchesRating =
        ratingFilter === "ALL" ||
        review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) /
      reviews.length
    : 0;

  const verifiedCount = reviews.filter(
    (review) => review.isVerifiedPurchase
  ).length;

  const fiveStarCount = reviews.filter(
    (review) => review.rating === 5
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <span>Admin</span>
              <span className="text-slate-300">/</span>
              <span>Reviews</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Customer Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Monitor product ratings and manage customer feedback.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchReviews();
            }}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            ↻ Refresh reviews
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
            label="Total reviews"
            value={reviews.length}
            detail="All submitted reviews"
            icon="▤"
          />
          <StatCard
            label="Average rating"
            value={Number(averageRating.toFixed(1))}
            detail="Out of 5 stars"
            icon="★"
          />
          <StatCard
            label="5-star reviews"
            value={fiveStarCount}
            detail="Highest customer ratings"
            icon="★"
          />
          <StatCard
            label="Verified purchases"
            value={verifiedCount}
            detail="Reviews from delivered orders"
            icon="✓"
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All reviews
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search customer feedback or filter by star rating.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search product, customer or comment"
                className={`${inputClass} min-w-0 sm:w-72`}
              />

              <select
                value={ratingFilter}
                onChange={(event) =>
                  setRatingFilter(event.target.value)
                }
                className={inputClass}
              >
                <option value="ALL">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredReviews.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                ★
              </div>

              <h3 className="font-semibold text-slate-800">
                No reviews found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Customer reviews will appear here after they submit feedback.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredReviews.map((review) => (
                <article
                  key={review._id}
                  className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-slate-900">
                        {review.product?.name || "Product unavailable"}
                      </h3>

                      {review.isVerifiedPurchase && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          Verified purchase
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-slate-500">
                      {review.user?.name || "Unknown customer"}
                      {review.user?.email
                        ? ` · ${review.user.email}`
                        : ""}
                    </p>

                    <p className="mt-3 text-lg tracking-wide text-amber-500">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                      <span className="ml-2 text-sm font-semibold text-slate-700">
                        {review.rating}/5
                      </span>
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {review.comment}
                    </p>

                    <p className="mt-3 text-xs text-slate-400">
                      Submitted{" "}
                      {new Date(review.createdAt).toLocaleDateString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteReview(review)}
                    disabled={deletingId === review._id}
                    className="shrink-0 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === review._id
                      ? "Deleting..."
                      : "Delete review"}
                  </button>
                </article>
              ))}
            </div>
          )}

          <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-xs font-medium text-slate-500">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </div>
        </section>

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Review Management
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
    

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useCartStore from "@/store/useCartStore";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  brand: string;
  stock: number;
  images: string[];
  rating: number;
  numReviews: number;
  variants: {
    name: string;
    options: string[];
  }[];
};

type Review = {
  _id: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    name: string;
    image?: string;
  } | null;
};

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedVariant, setSelectedVariant] = useState("");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const addToCart = useCartStore((state) => state.addToCart);

  async function fetchReviews() {
    const response = await fetch(
      `/api/products/${params.id}/reviews`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch reviews");
    }

    const data = await response.json();
    setReviews(data.reviews);
  }

  useEffect(() => {
    async function fetchProduct() {
      try {
        const response = await fetch(`/api/products/${params.id}`);

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data = await response.json();
        setProduct(data.product);

        await fetchReviews();
      } catch {
        setError("Unable to load product details.");
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [params.id]);

  async function handleReviewSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setReviewLoading(true);
    setReviewMessage("");

    try {
      const response = await fetch(
        `/api/products/${params.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rating,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setReviewMessage(data.message || "Failed to submit review.");
        return;
      }

      setReviewMessage("Review submitted successfully!");
      setComment("");
      setRating(5);

      await fetchReviews();

      const productResponse = await fetch(
        `/api/products/${params.id}`
      );

      if (productResponse.ok) {
        const productData = await productResponse.json();
        setProduct(productData.product);
      }
    } catch {
      setReviewMessage("Something went wrong. Please try again.");
    } finally {
      setReviewLoading(false);
    }
  }

  if (loading) {
    return <p className="p-8 text-center">Loading product...</p>;
  }

  if (error || !product) {
    return (
      <main className="p-8 text-center">
        <p className="text-red-600">{error || "Product not found."}</p>
        <Link href="/products" className="mt-4 inline-block text-blue-600">
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-8 py-12">
      <Link href="/products" className="text-blue-600 hover:underline">
        ← Back to Products
      </Link>

      <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-10 rounded-xl bg-white p-8 shadow-sm md:grid-cols-2">
        <div className="flex min-h-80 items-center justify-center rounded-xl bg-gray-100 text-8xl">
          {product.images?.[0] || "📦"}
        </div>

        <div>
          <p className="text-sm text-gray-500">{product.category}</p>

          <h1 className="mt-2 text-3xl font-bold text-gray-800">
            {product.name}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Brand: {product.brand}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-yellow-500">
              {"★".repeat(Math.round(product.rating || 0))}
              {"☆".repeat(5 - Math.round(product.rating || 0))}
            </span>

            <span className="text-sm text-gray-600">
              {(product.rating || 0).toFixed(1)} (
              {product.numReviews || 0} reviews)
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold text-blue-600">
            ₹{product.price}
          </p>

          <p className="mt-5 leading-7 text-gray-600">
            {product.description}
          </p>

          <p className="mt-5 text-sm text-green-600">
            Available Stock: {product.stock}
          </p>

          {product.variants.map((variant) => (
            <div key={variant.name} className="mt-5">
              <label className="mb-2 block font-medium text-gray-700">
                Select {variant.name}
              </label>

              <select
                value={
                  selectedVariant
                    .split(" | ")
                    .find((item) => item.startsWith(`${variant.name}:`))
                    ?.split(": ")[1] || ""
                }
                onChange={(event) => {
                  const current = selectedVariant
                    .split(" | ")
                    .filter(
                      (item) => !item.startsWith(`${variant.name}:`)
                    );

                  if (event.target.value) {
                    current.push(`${variant.name}: ${event.target.value}`);
                  }

                  setSelectedVariant(current.join(" | "));
                }}
                className="w-full rounded-lg border p-2"
              >
                <option value="">Choose {variant.name}</option>

                {variant.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <button
            onClick={() =>
              addToCart({
                productId: product._id,
                name: product.name,
                price: product.price,
                image: product.images?.[0] || "📦",
                variant: selectedVariant,
                quantity: 1,
              })
            }
            disabled={product.stock <= 0}
            className="mt-8 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mx-auto mt-12 max-w-4xl rounded-xl bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800">
          Customer Reviews
        </h2>

        <p className="mt-2 text-gray-600">
          Average Rating: {(product.rating || 0).toFixed(1)} / 5
        </p>

        <div className="mt-6 space-y-5">
          {reviews.length === 0 ? (
            <p className="text-gray-500">
              No reviews yet. Be the first to review this product!
            </p>
          ) : (
            reviews.map((review) => (
              <div
                key={review._id}
                className="border-b border-gray-200 pb-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-gray-800">
                    {review.user?.name || "Customer"}
                  </p>

                  <span className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="mt-2 text-yellow-500">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>

                <p className="mt-2 text-gray-600">
                  {review.comment}
                </p>

                {review.isVerifiedPurchase && (
                  <p className="mt-2 text-sm font-medium text-green-600">
                    ✓ Verified Purchase
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Add Review Form */}
        <div className="mt-10 border-t border-gray-200 pt-8">
          <h3 className="text-xl font-bold text-gray-800">
            Write a Review
          </h3>

          <form onSubmit={handleReviewSubmit} className="mt-5 space-y-5">
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Your Rating
              </label>

              <select
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
                className="rounded-lg border border-gray-300 p-3"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Your Comment
              </label>

              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Write your product experience..."
                rows={4}
                minLength={3}
                required
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-600"
              />
            </div>

            {reviewMessage && (
              <p className="text-sm text-blue-600">
                {reviewMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={reviewLoading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {reviewLoading ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

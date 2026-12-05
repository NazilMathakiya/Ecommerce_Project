
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/useCartStore";

type Product = {
  _id: string;
  name: string;
  price: number;
  category: string;
  images: string[];
  stock: number;
};

export default function WishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [failedImages, setFailedImages] = useState<string[]>([]);

  const wishlist = useCartStore((state) => state.wishlist);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    async function fetchWishlist() {
      try {
        const response = await fetch("/api/wishlist");

        if (!response.ok) {
          throw new Error("Unable to fetch wishlist");
        }

        const data = await response.json();
        setProducts(data.wishlist || []);
      } catch {
        setError("Unable to load wishlist. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchWishlist();
  }, []);

  const wishlistProducts = products.filter((product) =>
    wishlist.includes(product._id)
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 px-8 py-10">
        <p className="py-12 text-center text-gray-600">
          Loading wishlist...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8 sm:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-800">
          My Wishlist
        </h1>

        <Link
          href="/products"
          className="text-blue-600 hover:underline"
        >
          Back to Products
        </Link>
      </div>

      {error ? (
        <p className="rounded-xl bg-white p-8 text-center text-red-600">
          {error}
        </p>
      ) : wishlistProducts.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <p className="text-lg text-gray-600">
            Your wishlist is empty.
          </p>

          <Link
            href="/products"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {wishlistProducts.map((product) => {
            const image = product.images?.[0] || "";
            const imageFailed = failedImages.includes(product._id);

            return (
              <div
                key={product._id}
                className="rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <Link href={`/products/${product._id}`}>
                  <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                    {image && !imageFailed ? (
                      <img
                        src={image}
                        alt={product.name}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((current) =>
                            current.includes(product._id)
                              ? current
                              : [...current, product._id]
                          )
                        }
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <span className="text-5xl text-gray-400">
                        📦
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 text-lg font-semibold text-gray-800">
                    {product.name}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {product.category}
                  </p>
                </Link>

                <p className="mt-2 font-bold text-blue-600">
                  ₹{product.price}
                </p>

                <button
                  onClick={() =>
                    addToCart({
                      productId: product._id,
                      name: product.name,
                      price: product.price,
                      image: image || "📦",
                      variant: "",
                      quantity: 1,
                    })
                  }
                  disabled={product.stock <= 0}
                  className="mt-4 w-full rounded-lg bg-blue-600 py-2 text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                </button>

                <button
                  onClick={() => toggleWishlist(product._id)}
                  className="mt-2 w-full rounded-lg border border-red-500 py-2 text-red-500 hover:bg-red-50"
                >
                  Remove from Wishlist
                </button>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useCartStore from "@/store/useCartStore";

type Product = {
  _id: string;
  name: string;
  price: number;
  category: string;
  subCategory?: string;
  description: string;
  images: string[];
  stock: number;
};

function formatName(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getCategoryName(slug: string) {
  if (slug === "home-kitchen") return "Home & Kitchen";
  return formatName(slug);
}

export default function CategoryProductsPage() {
  const params = useParams();
  const slug = params.slug as string[];

  const categorySlug = slug?.[0] || "";
  const subCategorySlug = slug?.[1] || "";

  const category = getCategoryName(categorySlug);
  const subCategory = subCategorySlug
    ? formatName(subCategorySlug)
    : "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const addToCart = useCartStore((state) => state.addToCart);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const wishlist = useCartStore((state) => state.wishlist);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const query = new URLSearchParams({
          category,
          page: "1",
          limit: "24",
          sort: "newest",
        });

        if (subCategory) {
          query.set("subCategory", subCategory);
        }

        const response = await fetch(`/api/products?${query.toString()}`);

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = await response.json();
        setProducts(data.products || []);
      } catch {
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    if (categorySlug) {
      fetchProducts();
    }
  }, [category, subCategory, categorySlug]);

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/categories"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← All Categories
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-800">
            {subCategory || category}
          </h1>

          <p className="mt-2 text-gray-500">
            Explore products in {subCategory || category}.
          </p>
        </div>

        {loading ? (
          <p className="py-12 text-center text-gray-600">
            Loading products...
          </p>
        ) : error ? (
          <p className="py-12 text-center text-red-600">{error}</p>
        ) : products.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-800">
              No products found
            </p>
            <p className="mt-2 text-sm text-gray-500">
              There are currently no products in this category.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm text-gray-500">
              {products.length} products found
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="rounded-xl bg-white p-5 shadow-sm"
                >
                  <Link href={`/products/${product._id}`}>
                    <div className="flex h-40 items-center justify-center rounded-lg bg-gray-100 text-5xl">
                      {product.images?.[0] || "📦"}
                    </div>

                    <h2 className="mt-4 font-semibold text-gray-800">
                      {product.name}
                    </h2>
                  </Link>

                  <p className="mt-1 text-sm text-gray-500">
                    {product.category}
                    {product.subCategory
                      ? ` · ${product.subCategory}`
                      : ""}
                  </p>

                  <p className="mt-2 font-bold text-blue-600">
                    ₹{product.price}
                  </p>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() =>
                        addToCart({
                          productId: product._id,
                          name: product.name,
                          price: product.price,
                          image: product.images?.[0] || "📦",
                          variant: "",
                          quantity: 1,
                        })
                      }
                      disabled={product.stock <= 0}
                      className="flex-1 rounded-lg bg-blue-600 py-2 text-sm text-white hover:bg-blue-700 disabled:bg-gray-400"
                    >
                      {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
                    </button>

                    <button
                      onClick={() => toggleWishlist(product._id)}
                      className="rounded-lg border px-3 py-2"
                    >
                      {wishlist.includes(product._id) ? "❤️" : "🤍"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

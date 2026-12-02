
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/useCartStore";

type Product = {
  _id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
  stock: number;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");
  const [appliedMinPrice, setAppliedMinPrice] = useState("");
  const [appliedMaxPrice, setAppliedMaxPrice] = useState("");
  const [appliedSort, setAppliedSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination | null>(null);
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
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "8",
          sort: appliedSort,
        });

        if (appliedSearch) params.set("search", appliedSearch);
        if (appliedCategory) params.set("category", appliedCategory);
        if (appliedMinPrice) params.set("minPrice", appliedMinPrice);
        if (appliedMaxPrice) params.set("maxPrice", appliedMaxPrice);

        const response = await fetch(`/api/products?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(data.products);
        setPagination(data.pagination);
      } catch {
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [
    page,
    appliedSearch,
    appliedCategory,
    appliedMinPrice,
    appliedMaxPrice,
    appliedSort,
  ]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0))
    ) {
      setError("Please enter valid non-negative prices.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setError("Minimum price cannot exceed maximum price.");
      return;
    }

    setPage(1);
    setAppliedSearch(search.trim());
    setAppliedCategory(category);
    setAppliedMinPrice(minPrice.trim());
    setAppliedMaxPrice(maxPrice.trim());
    setAppliedSort(sort);
  }

  return (
    <main className="min-h-screen bg-gray-50 px-8 py-12">
      <h1 className="mb-8 text-3xl font-bold text-gray-800">
        All Products
      </h1>

      <form
        onSubmit={handleSearch}
        className="mb-8 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      >
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
        />

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Fashion">Fashion</option>
          <option value="Home & Kitchen">Home & Kitchen</option>
          <option value="Books">Books</option>
        </select>

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="newest">Newest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Minimum price (₹)"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          className="rounded-lg border px-4 py-2"
        />

        <input
          type="number"
          min="0"
          placeholder="Maximum price (₹)"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          className="rounded-lg border px-4 py-2"
        />

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Apply Filters
        </button>
      </form>

      {loading ? (
        <p className="text-center text-gray-600">Loading products...</p>
      ) : error ? (
        <p className="text-center text-red-600">{error}</p>
      ) : products.length === 0 ? (
        <p className="text-gray-600">No products found.</p>
      ) : (
        <>
          <p className="mb-5 text-sm text-gray-500">
            Showing {products.length} of {pagination?.totalProducts} products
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

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={page <= 1}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-gray-700">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= pagination.totalPages}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

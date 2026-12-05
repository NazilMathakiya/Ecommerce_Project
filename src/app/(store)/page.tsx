
import Link from "next/link";

import Product from "@/models/Product";
import { getProducts } from "@/lib/services/product.service";

export const revalidate = 60;

const categoryIcons: Record<string, string> = {
  Electronics: "💻",
  Fashion: "👕",
  "Home & Kitchen": "🏠",
  Books: "📚",
  Sports: "⚽",
  Beauty: "✨",
  Toys: "🧸",
  Grocery: "🛒",
};

export default async function Home() {
  const [{ products }, categoryValues] = await Promise.all([
    getProducts({ page: 1, limit: 8, sortBy: "newest" }),
    Product.distinct("category", { isActive: true }),
  ]);

  const categories = categoryValues
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  const featuredProducts = products.map((product) => ({
    _id: product._id.toString(),
    name: product.name,
    price: product.price,
    category: product.category,
    images: product.images || [],
    rating: product.rating || 0,
    numReviews: product.numReviews || 0,
    stock: product.stock,
  }));

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 text-white">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
              Your everyday shopping destination
            </span>

            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Everything you need,
              <span className="block text-blue-300">
                all in one place.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-blue-100 sm:text-lg">
              Discover quality products, explore your favorite categories,
              and enjoy a simple and convenient shopping experience with
              ShopEase.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/products"
                className="rounded-xl bg-white px-7 py-3.5 font-bold text-blue-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
              >
                Shop Now
              </Link>

              <Link
                href="/categories"
                className="rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 font-semibold text-white transition hover:bg-white/20"
              >
                Explore Categories
              </Link>
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-white/15 pt-7">
              <div>
                <p className="text-2xl font-bold">Easy</p>
                <p className="mt-1 text-sm text-blue-200">
                  Shopping
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">Secure</p>
                <p className="mt-1 text-sm text-blue-200">
                  Checkout
                </p>
              </div>

              <div>
                <p className="text-2xl font-bold">Quality</p>
                <p className="mt-1 text-sm text-blue-200">
                  Products
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute inset-5 rounded-full bg-blue-400/20 blur-3xl" />

            <div className="relative rounded-3xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-md sm:p-8">
              <div className="rounded-2xl bg-white p-6 text-gray-900 shadow-xl sm:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-blue-600">
                      SHOPEASE COLLECTION
                    </p>
                    <h2 className="mt-2 text-2xl font-extrabold">
                      Find your favorites
                    </h2>
                  </div>

                  <span className="text-4xl">🛍️</span>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-blue-50 p-5 text-center">
                    <span className="text-4xl">💻</span>
                    <p className="mt-3 font-semibold">Electronics</p>
                  </div>

                  <div className="rounded-2xl bg-indigo-50 p-5 text-center">
                    <span className="text-4xl">👕</span>
                    <p className="mt-3 font-semibold">Fashion</p>
                  </div>

                  <div className="rounded-2xl bg-amber-50 p-5 text-center">
                    <span className="text-4xl">🏠</span>
                    <p className="mt-3 font-semibold">Home</p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 p-5 text-center">
                    <span className="text-4xl">⚽</span>
                    <p className="mt-3 font-semibold">Sports</p>
                  </div>
                </div>

                <Link
                  href="/products"
                  className="mt-6 block rounded-xl bg-blue-600 px-5 py-3 text-center font-bold text-white transition hover:bg-blue-700"
                >
                  Browse All Products
                </Link>
              </div>

              <div className="absolute -bottom-5 -left-4 rounded-2xl border border-gray-100 bg-white px-5 py-3 text-gray-900 shadow-xl sm:-left-8">
                <p className="text-sm font-bold">A better way to shop</p>
                <p className="mt-1 text-xs text-gray-500">
                  Simple · Convenient · Secure
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shopping benefits */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-7 sm:grid-cols-3 sm:px-8">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
              🚚
            </span>
            <div>
              <h3 className="font-bold text-gray-900">
                Convenient Shopping
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Shop from anywhere
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
              🔒
            </span>
            <div>
              <h3 className="font-bold text-gray-900">
                Secure Checkout
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                A straightforward order process
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
              ⭐
            </span>
            <div>
              <h3 className="font-bold text-gray-900">
                Quality Products
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Explore our product collection
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Explore our collection
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Shop by Category
            </h2>
            <p className="mt-3 text-gray-500">
              Find the products you are looking for.
            </p>
          </div>

          <Link
            href="/categories"
            className="font-semibold text-blue-600 hover:text-blue-800"
          >
            View All Categories →
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category, index) => (
              <Link
                key={category}
                href={`/products?category=${encodeURIComponent(category)}`}
                className="group rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl transition group-hover:bg-blue-100">
                  {categoryIcons[category] || "🛍️"}
                </span>

                <h3 className="mt-4 font-bold text-gray-800 transition group-hover:text-blue-600">
                  {category}
                </h3>

                <p className="mt-2 text-xs font-medium text-gray-400">
                  Explore products →
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
            Categories will appear here when products are available.
          </p>
        )}
      </section>

      {/* Latest products */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Fresh finds
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Latest Products
              </h2>
              <p className="mt-3 text-gray-500">
                Take a look at what is new in our store.
              </p>
            </div>

            <Link
              href="/products"
              className="font-semibold text-blue-600 hover:text-blue-800"
            >
              View All Products →
            </Link>
          </div>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product._id}`}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative flex h-60 items-center justify-center overflow-hidden bg-gray-50 p-5">
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-6xl text-gray-300">📦</span>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                      New Arrival
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                      {product.category}
                    </p>

                    <h3 className="mt-2 line-clamp-2 min-h-12 font-bold text-gray-900 transition group-hover:text-blue-600">
                      {product.name}
                    </h3>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <p className="text-xl font-extrabold text-blue-700">
                        ₹{product.price.toLocaleString("en-IN")}
                      </p>

                      {product.numReviews > 0 && (
                        <span className="text-sm font-medium text-amber-600">
                          ★ {product.rating.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 border-t border-gray-100 pt-4">
                      <span className="text-sm font-bold text-blue-600">
                        View Product →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center text-gray-500">
              Products will appear here when they are added to the store.
            </p>
          )}
        </div>
      </section>

      {/* Closing banner */}
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-20">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 px-7 py-12 text-center text-white shadow-lg sm:px-12">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-200">
            Your next favorite product is waiting
          </p>

          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold sm:text-4xl">
            Ready to discover something great?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-blue-100">
            Explore the ShopEase collection and find something that fits
            your needs.
          </p>

          <Link
            href="/products"
            className="mt-8 inline-flex rounded-xl bg-white px-7 py-3.5 font-bold text-blue-800 transition hover:bg-blue-50"
          >
            Start Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

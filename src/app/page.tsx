
import Link from "next/link";

const categories = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Books",
  "Sports",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="flex min-h-[400px] flex-col items-center justify-center bg-blue-600 px-6 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">
          Welcome to ShopEase
        </h1>

        <p className="mt-4 max-w-xl text-lg">
          Discover amazing products at great prices.
          Shop your favorite products in one place.
        </p>

        <Link
          href="/products"
          className="mt-8 rounded-lg bg-white px-6 py-3 font-semibold text-blue-600 hover:bg-gray-100"
        >
          Explore Products
        </Link>
      </section>

      {/* Categories */}
      <section className="px-8 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold text-gray-800">
          Shop by Category
        </h2>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category}
              className="rounded-xl bg-white p-8 text-center shadow-sm transition hover:shadow-md"
            >
              <h3 className="text-xl font-semibold text-gray-800">
                {category}
              </h3>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

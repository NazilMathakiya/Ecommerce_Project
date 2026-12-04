
import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md text-center">
        <div className="text-7xl">📦</div>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Product Not Found
        </h1>

        <p className="mt-3 text-gray-600">
          This product may have been removed, is no longer available,
          or the product link is invalid.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/products"
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Browse Products
          </Link>

          <Link
            href="/"
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

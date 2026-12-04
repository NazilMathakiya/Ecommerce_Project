import Link from "next/link";

export default function AccountNotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md text-center">
        <div className="text-6xl">📦</div>

        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          Order Not Found
        </h1>

        <p className="mt-3 text-gray-600">
          The order you're looking for does not exist or is unavailable.
        </p>

        <Link
          href="/orders"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Back to My Orders
        </Link>
      </div>
    </main>
  );
}
import Link from "next/link";

export default function AdminNotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-6xl font-extrabold text-indigo-600">404</p>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Admin page not found
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-600">
          The admin page you're looking for doesn't exist or may have been moved.
        </p>

        <Link
          href="/admin"
          className="mt-7 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Back to Admin Dashboard
        </Link>
      </div>
    </main>
  );
}
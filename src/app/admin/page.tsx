
import Link from "next/link";

const adminSections = [
  {
    title: "Manage Products",
    description: "Add and manage products in your store.",
    href: "/admin/products",
    button: "Manage Products",
  },
  {
    title: "Manage Orders",
    description: "View customer orders and update their status.",
    href: "/admin/orders",
    button: "Manage Orders",
  },
  {
    title: "Revenue Dashboard",
    description: "View sales, refunds and net revenue.",
    href: "/admin/revenue",
    button: "View Revenue",
  },
];

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="font-semibold text-blue-600">ShopEase Admin</p>

          <h1 className="mt-2 text-3xl font-bold text-gray-800">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-gray-600">
            Manage your store, products, orders and revenue.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {adminSections.map((section) => (
            <div
              key={section.href}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-semibold text-gray-800">
                {section.title}
              </h2>

              <p className="mt-3 min-h-12 text-gray-600">
                {section.description}
              </p>

              <Link
                href={section.href}
                className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
              >
                {section.button}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

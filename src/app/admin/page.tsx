
import Link from "next/link";

const adminSections = [
  {
    title: "Manage Products",
    description:
      "Add new products, update product information, manage pricing and monitor inventory.",
    href: "/admin/products",
    icon: "▦",
    action: "View products",
    tag: "Inventory",
  },
  {
    title: "Manage Orders",
    description:
      "Review customer orders, track order progress and update delivery statuses.",
    href: "/admin/orders",
    icon: "▤",
    action: "View orders",
    tag: "Sales",
  },
  {
    title: "Revenue Dashboard",
    description:
      "Monitor store revenue, understand sales performance and review financial activity.",
    href: "/admin/revenue",
    icon: "↗",
    action: "View revenue",
    tag: "Analytics",
  },
];

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Welcome section */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 to-indigo-600 p-7 text-white shadow-sm sm:p-9">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-50">
              SHOPEASE ADMINISTRATION
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              Welcome to your dashboard
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
              Manage your ecommerce store from one place. Access products,
              orders and revenue tools using the sections below.
            </p>

            <Link
              href="/admin/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
              Manage your store
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        {/* Section heading */}
        <section>
          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Store management
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a section to manage your store.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {adminSections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="group flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-2xl font-semibold text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    {section.icon}
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    {section.tag}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-bold text-slate-900">
                  {section.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
                  {section.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm font-semibold text-indigo-600">
                    {section.action}
                  </span>
                  <span className="text-lg text-indigo-600 transition group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Admin information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
              ✓
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Store administration
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Use the management sections to maintain your catalog,
                process orders and review store performance. Make sure
                product stock and order statuses stay up to date.
              </p>
            </div>
          </div>
        </section>

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Store Management
        </p>
      </div>
    </main>
  );
}

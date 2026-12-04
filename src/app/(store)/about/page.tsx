
import Link from "next/link";

const features = [
  {
    icon: "🛍️",
    title: "Wide Product Selection",
    description:
      "Explore products across electronics, fashion, home and kitchen, books, and more.",
  },
  {
    icon: "🔒",
    title: "Secure Shopping",
    description:
      "Shop through your personal account and manage your orders securely.",
  },
  {
    icon: "📦",
    title: "Order Management",
    description:
      "Track your purchases, view order history, and request returns when eligible.",
  },
  {
    icon: "⭐",
    title: "Customer Reviews",
    description:
      "Share your experience by rating and reviewing products you have purchased.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-blue-600 px-6 py-20 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">
          About ShopEase
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-blue-100">
          Making online shopping simple, convenient, and enjoyable.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm md:p-12">
          <h2 className="text-2xl font-bold text-gray-800">
            Who We Are
          </h2>
          <p className="mt-5 leading-8 text-gray-600">
            ShopEase is an online shopping platform designed to
            provide customers with a convenient way to discover
            products, manage their shopping carts, and place orders
            from one place.
          </p>
          <p className="mt-4 leading-8 text-gray-600">
            Our platform brings together product browsing, secure
            account access, order tracking, customer reviews, and
            return management to create a complete shopping
            experience.
          </p>
        </div>

        <div className="mt-12 text-center">
          <h2 className="text-3xl font-bold text-gray-800">
            What ShopEase Offers
          </h2>
          <p className="mt-3 text-gray-600">
            Useful features designed around your shopping journey.
          </p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-gray-200 bg-white p-7 shadow-sm"
            >
              <div className="text-4xl">{feature.icon}</div>
              <h3 className="mt-4 text-xl font-semibold text-gray-800">
                {feature.title}
              </h3>
              <p className="mt-3 leading-7 text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-xl bg-blue-50 p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            Start Shopping Today
          </h2>
          <p className="mt-3 text-gray-600">
            Discover products and enjoy a convenient shopping
            experience with ShopEase.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Explore Products
          </Link>
        </div>
      </section>
    </main>
  );
}

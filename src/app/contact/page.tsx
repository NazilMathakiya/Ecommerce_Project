
import Link from "next/link";

const supportOptions = [
  {
    icon: "📦",
    title: "Order Support",
    description:
      "Check your order status, delivery progress, cancellations and return requests.",
    link: "/orders",
    linkText: "View My Orders",
  },
  {
    icon: "🛍️",
    title: "Product Assistance",
    description:
      "Browse our products and find the details you need before placing an order.",
    link: "/products",
    linkText: "Explore Products",
  },
  {
    icon: "👤",
    title: "Account Assistance",
    description:
      "Access your account, wishlist and shopping cart from your personal account.",
    link: "/login",
    linkText: "Go to Account",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-blue-600 px-6 py-16 text-center text-white">
        <h1 className="text-4xl font-bold md:text-5xl">
          Contact Us
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
          Need help with your shopping experience? Find the right
          support section below.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-gray-800">
            How Can We Help?
          </h2>
          <p className="mt-3 text-gray-600">
            Choose the section related to your question.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {supportOptions.map((option) => (
            <div
              key={option.title}
              className="rounded-xl border border-gray-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="text-4xl">{option.icon}</div>

              <h3 className="mt-5 text-xl font-semibold text-gray-800">
                {option.title}
              </h3>

              <p className="mt-3 min-h-20 text-sm leading-6 text-gray-600">
                {option.description}
              </p>

              <Link
                href={option.link}
                className="mt-5 inline-block font-semibold text-blue-600 hover:text-blue-700"
              >
                {option.linkText} →
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-blue-100 bg-blue-50 p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800">
            Thank You for Shopping with ShopEase!
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-gray-600">
            We aim to make your online shopping experience simple
            and convenient. Explore our store and discover products
            you will love.
          </p>

          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

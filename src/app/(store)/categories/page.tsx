
import Link from "next/link";

const categories = [
  {
    name: "Electronics",
    slug: "electronics",
    description: "Explore electronic devices and accessories.",
    icon: "💻",
    subcategories: ["Mobile", "Laptop", "Accessories", "Audio"],
  },
  {
    name: "Fashion",
    slug: "fashion",
    description: "Discover clothing and fashion essentials.",
    icon: "👕",
    subcategories: ["Men", "Women", "Footwear", "Accessories"],
  },
  {
    name: "Home & Kitchen",
    slug: "home-kitchen",
    description: "Find useful products for your home.",
    icon: "🏠",
    subcategories: ["Furniture", "Kitchen Appliances", "Decor"],
  },
  {
    name: "Books",
    slug: "books",
    description: "Explore books across different genres.",
    icon: "📚",
    subcategories: ["Education", "Fiction", "Technology"],
  },
];

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Shop by Category
          </h1>
          <p className="mt-3 text-gray-600">
            Explore our product categories and find what you need.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <section
              key={category.slug}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <Link
                href={`/categories/${category.slug}`}
                className="group"
              >
                <div className="mb-4 text-4xl">{category.icon}</div>
                <h2 className="text-xl font-bold text-gray-900 group-hover:text-blue-600">
                  {category.name}
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  {category.description}
                </p>
              </Link>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-700">
                  Subcategories
                </h3>

                <div className="flex flex-wrap gap-2">
                  {category.subcategories.map((subCategory) => (
                    <Link
                      key={subCategory}
                      href={`/categories/${category.slug}/${encodeURIComponent(
                        subCategory.toLowerCase().replace(/\s+/g, "-")
                      )}`}
                      className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600 transition hover:bg-blue-100 hover:text-blue-700"
                    >
                      {subCategory}
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

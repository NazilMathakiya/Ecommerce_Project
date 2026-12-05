
import Link from "next/link";

type ProductSidebarProps = {
  categories: string[];
  brands: string[];
};

const priceRanges = [
  { label: "Under ₹1,000", minPrice: "0", maxPrice: "999" },
  { label: "₹1,000 – ₹5,000", minPrice: "1000", maxPrice: "5000" },
  { label: "₹5,000 – ₹10,000", minPrice: "5000", maxPrice: "10000" },
  { label: "Above ₹10,000", minPrice: "10000", maxPrice: "" },
];

export default function ProductSidebar({
  categories,
  brands,
}: ProductSidebarProps) {
  return (
    <aside className="w-full shrink-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:w-64">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Filters</h2>
        <Link
          href="/products"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Clear all
        </Link>
      </div>

      <div className="mb-6">
        <h3 className="mb-3 font-semibold text-gray-800">Categories</h3>
        <ul className="space-y-2">
          {categories.map((category) => (
            <li key={category}>
              <Link
                href={`/products?category=${encodeURIComponent(category)}`}
                className="text-sm text-gray-600 hover:text-blue-600"
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-6 border-t border-gray-100 pt-5">
        <h3 className="mb-3 font-semibold text-gray-800">Brands</h3>
        <ul className="space-y-2">
          {brands.map((brand) => (
            <li key={brand}>
              <Link
                href={`/products?brand=${encodeURIComponent(brand)}`}
                className="text-sm text-gray-600 hover:text-blue-600"
              >
                {brand}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h3 className="mb-3 font-semibold text-gray-800">Price Range</h3>
        <ul className="space-y-2">
          {priceRanges.map((range) => {
            const params = new URLSearchParams();
            params.set("minPrice", range.minPrice);

            if (range.maxPrice) {
              params.set("maxPrice", range.maxPrice);
            }

            return (
              <li key={range.label}>
                <Link
                  href={`/products?${params.toString()}`}
                  className="text-sm text-gray-600 hover:text-blue-600"
                >
                  {range.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}

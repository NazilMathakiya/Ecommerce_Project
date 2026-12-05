
import Link from "next/link";

type RelatedProduct = {
  _id: string;
  name: string;
  price: number;
  category: string;
  images: string[];
};

type Props = {
  products: RelatedProduct[];
};

export default function RelatedProducts({ products }: Props) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto mt-8 max-w-5xl rounded-xl bg-white p-5 shadow-sm sm:p-8">
      <h2 className="text-2xl font-bold text-gray-800">
        Related Products
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Explore more products from the same category.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => {
          const image = product.images?.[0];

          return (
            <Link
              key={product._id}
              href={`/products/${product._id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-md"
            >
              <div className="h-48 overflow-hidden bg-gray-100">
                {image ? (
                  <img
                    src={image}
                    alt={product.name}
                    className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-5xl text-gray-400">
                    📦
                  </div>
                )}
              </div>

              <div className="p-4">
                <p className="text-xs text-gray-500">
                  {product.category}
                </p>

                <h3 className="mt-2 line-clamp-2 min-h-12 font-semibold text-gray-800 group-hover:text-blue-600">
                  {product.name}
                </h3>

                <p className="mt-3 font-bold text-blue-600">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>

                <p className="mt-3 text-sm font-medium text-blue-600">
                  View Product →
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

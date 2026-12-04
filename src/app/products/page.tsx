import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import { getProducts } from "@/lib/services/product.service";
import ProductListingClient from "@/components/products/ProductListingClient";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await connectToDatabase();

  const [{ products, pagination }, categoryValues] = await Promise.all([
    getProducts({
      page: 1,
      limit: 8,
      sortBy: "newest",
    }),
    Product.distinct("category", { isActive: true }),
  ]);

  const initialProducts = products.map((product) => ({
    _id: String(product._id),
    name: product.name,
    price: product.price,
    category: product.category,
    subCategory: product.subCategory || "",
    description: product.description,
    images: product.images || [],
    stock: product.stock,
  }));

  const categories = categoryValues
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  return (
    <ProductListingClient
      initialProducts={initialProducts}
      initialPagination={pagination}
      initialCategories={categories}
    />
  );
}
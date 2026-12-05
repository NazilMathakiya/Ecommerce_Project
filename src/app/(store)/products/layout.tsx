
import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import ProductSidebar from "@/components/products/ProductSidebar";

export const revalidate = 60;

function cleanValues(values: unknown[]): string[] {
  return values
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
}

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connectToDatabase();

  const [categoryValues, brandValues] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  const categories = cleanValues(categoryValues);
  const brands = cleanValues(brandValues);

  return (
    <div className="min-h-screen w-full bg-gray-50">
      <div className="flex w-full flex-col items-start gap-8 px-8 py-12 lg:flex-row">
        <ProductSidebar
          categories={categories}
          brands={brands}
        />

        <div className="min-w-0 w-full flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}

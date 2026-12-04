
import { getProducts } from "@/lib/services/product.service";
import CategoryProductsClient from "@/components/categories/CategoryProductsClient";

export const revalidate = 60;

const categoryPaths = [
  {
    slug: "electronics",
    subcategories: ["mobile", "laptop", "accessories", "audio"],
  },
  {
    slug: "fashion",
    subcategories: ["men", "women", "footwear", "accessories"],
  },
  {
    slug: "home-kitchen",
    subcategories: ["furniture", "kitchen-appliances", "decor"],
  },
  {
    slug: "books",
    subcategories: ["education", "fiction", "technology"],
  },
];

type PageProps = {
  params: Promise<{
    slug: string[];
  }>;
};

function formatName(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getCategoryName(slug: string) {
  if (slug === "home-kitchen") return "Home & Kitchen";
  return formatName(slug);
}

export function generateStaticParams() {
  return categoryPaths.flatMap((category) => [
    {
      slug: [category.slug],
    },
    ...category.subcategories.map((subCategory) => ({
      slug: [category.slug, subCategory],
    })),
  ]);
}

export default async function CategoryProductsPage({
  params,
}: PageProps) {
  const { slug } = await params;

  const categorySlug = slug?.[0] || "";
  const subCategorySlug = slug?.[1] || "";

  if (!categorySlug) {
    return null;
  }

  const category = getCategoryName(categorySlug);
  const subCategory = subCategorySlug
    ? formatName(subCategorySlug)
    : "";

  const { products } = await getProducts({
    category,
    subCategory,
    page: 1,
    limit: 24,
    sortBy: "newest",
  });

  const initialProducts = products.map((product) => ({
    _id: product._id.toString(),
    name: product.name,
    price: product.price,
    category: product.category,
    subCategory: product.subCategory || "",
    description: product.description,
    images: product.images || [],
    stock: product.stock,
  }));

  return (
    <CategoryProductsClient
      category={category}
      subCategory={subCategory}
      initialProducts={initialProducts}
    />
  );
}

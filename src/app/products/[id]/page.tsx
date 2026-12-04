
import { notFound } from "next/navigation";
import mongoose from "mongoose";

import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import { getActiveProductById } from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";
import ProductDetailsClient from "@/components/products/ProductDetailsClient";

export const revalidate = 60;

type PageProps = {
  params: Promise<{ id: string }>;
};

type ProductVariant = {
  name: string;
  options: string[];
};

export async function generateStaticParams() {
  await connectToDatabase();

  const products = await Product.find({ isActive: true })
    .select("_id")
    .lean();

  return products.map((product) => ({
    id: product._id.toString(),
  }));
}

export default async function ProductDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  const product = await getActiveProductById(id);

  if (!product) {
    notFound();
  }

  const reviews = await getProductReviews(id);

  const variants = (product.variants || []) as ProductVariant[];

  const initialProduct = {
    _id: product._id.toString(),
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    brand: product.brand,
    stock: product.stock,
    images: product.images || [],
    rating: product.rating || 0,
    numReviews: product.numReviews || 0,
    variants: variants.map((variant: ProductVariant) => ({
      name: variant.name,
      options: variant.options || [],
    })),
  };

  const initialReviews = reviews.map((review) => {
    const user = review.user as unknown as {
      _id: mongoose.Types.ObjectId;
      name?: string;
      image?: string;
    } | null;

    return {
      _id: review._id.toString(),
      rating: review.rating,
      comment: review.comment,
      isVerifiedPurchase: review.isVerifiedPurchase,
      createdAt: review.createdAt.toISOString(),
      user: user
        ? {
            _id: user._id.toString(),
            name: user.name || "Customer",
            image: user.image || "",
          }
        : null,
    };
  });

  return (
    <ProductDetailsClient
      initialProduct={initialProduct}
      initialReviews={initialReviews}
    />
  );
}

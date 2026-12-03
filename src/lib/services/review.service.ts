
import mongoose from "mongoose";

import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import Review from "@/models/Review";
import Order from "@/models/Order";

async function updateProductRating(productId: string) {
  const ratingData = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(productId, {
    rating: ratingData[0]?.averageRating ?? 0,
    numReviews: ratingData[0]?.totalReviews ?? 0,
  });
}

export async function getProductReviews(productId: string) {
  await connectToDatabase();

  return Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 });
}

export async function createProductReview(params: {
  productId: string;
  userId: string;
  rating: number;
  comment: string;
}) {
  await connectToDatabase();

  const { productId, userId, rating, comment } = params;

  const product = await Product.findById(productId);

  if (!product || !product.isActive) {
    throw new Error("PRODUCT_NOT_FOUND");
  }

  const purchasedOrder = await Order.findOne({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  if (!purchasedOrder) {
    throw new Error("PURCHASE_NOT_DELIVERED");
  }

  const existingReview = await Review.findOne({
    product: productId,
    user: userId,
  });

  if (existingReview) {
    throw new Error("REVIEW_ALREADY_EXISTS");
  }

  const review = await Review.create({
    product: productId,
    user: userId,
    rating,
    comment,
    isVerifiedPurchase: true,
  });

  await updateProductRating(productId);

  return review;
}

export async function updateOwnReview(params: {
  reviewId: string;
  userId: string;
  rating: number;
  comment: string;
}) {
  await connectToDatabase();

  const review = await Review.findOne({
    _id: params.reviewId,
    user: params.userId,
  });

  if (!review) {
    throw new Error("REVIEW_NOT_FOUND");
  }

  review.rating = params.rating;
  review.comment = params.comment;

  await review.save();
  await updateProductRating(review.product.toString());

  return review;
}

export async function deleteOwnReview(
  reviewId: string,
  userId: string
) {
  await connectToDatabase();

  const review = await Review.findOneAndDelete({
    _id: reviewId,
    user: userId,
  });

  if (!review) {
    throw new Error("REVIEW_NOT_FOUND");
  }

  await updateProductRating(review.product.toString());

  return review;
}

export async function getAllReviewsForAdmin() {
  await connectToDatabase();

  return Review.find()
    .populate("user", "name email")
    .populate("product", "name images")
    .sort({ createdAt: -1 })
    .lean();
}

export async function deleteReviewAsAdmin(reviewId: string) {
  await connectToDatabase();

  const review = await Review.findById(reviewId);

  if (!review) {
    throw new Error("REVIEW_NOT_FOUND");
  }

  const productId = review.product.toString();

  await Review.findByIdAndDelete(reviewId);
  await updateProductRating(productId);

  return review;
}

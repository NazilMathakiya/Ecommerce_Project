
import { NextResponse } from "next/server";

import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const subCategory = searchParams.get("subCategory") || "";
    const brand = searchParams.get("brand") || "";

    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");

    const minPrice =
      minPriceParam !== null ? Number(minPriceParam) : null;
    const maxPrice =
      maxPriceParam !== null ? Number(maxPriceParam) : null;

    const sortBy = searchParams.get("sort") || "newest";

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      24,
      Math.max(1, Number(searchParams.get("limit")) || 8)
    );

    if (
      (minPrice !== null &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null &&
        (!Number.isFinite(maxPrice) || maxPrice < 0))
    ) {
      return NextResponse.json(
        { message: "Invalid price range" },
        { status: 400 }
      );
    }

    if (
      minPrice !== null &&
      maxPrice !== null &&
      minPrice > maxPrice
    ) {
      return NextResponse.json(
        { message: "Minimum price cannot exceed maximum price" },
        { status: 400 }
      );
    }

    const filter: Record<string, unknown> = {
      isActive: true,
    };

    if (search.trim()) {
      filter.name = {
        $regex: escapeRegex(search.trim()),
        $options: "i",
      };
    }

    if (category.trim()) {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    if (subCategory.trim()) {
      filter.subCategory = {
        $regex: `^${escapeRegex(subCategory.trim())}$`,
        $options: "i",
      };
    }

    if (brand.trim()) {
      filter.brand = {
        $regex: escapeRegex(brand.trim()),
        $options: "i",
      };
    }

    if (minPrice !== null || maxPrice !== null) {
      const priceFilter: Record<string, number> = {};

      if (minPrice !== null) {
        priceFilter.$gte = minPrice;
      }

      if (maxPrice !== null) {
        priceFilter.$lte = maxPrice;
      }

      filter.price = priceFilter;
    }

    let sortOptions: Record<string, 1 | -1> = {
      createdAt: -1,
    };

    if (sortBy === "price-low") {
      sortOptions = { price: 1 };
    } else if (sortBy === "price-high") {
      sortOptions = { price: -1 };
    }

    const totalProducts = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
      },
    });
  } catch (error) {
    console.error("Products API error:", error);

    return NextResponse.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}


import { NextResponse } from "next/server";

import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim() || "";

    const activeFilter = { isActive: true };

    const categories = await Product.distinct(
      "category",
      activeFilter
    );

    let subCategories: string[] = [];

    if (category) {
      const escapedCategory = category.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const values = await Product.distinct("subCategory", {
        isActive: true,
        category: {
          $regex: `^${escapedCategory}$`,
          $options: "i",
        },
      });

      subCategories = values
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
    }

    return NextResponse.json({
      categories: categories
        .filter((value): value is string => typeof value === "string")
        .map((value) => value.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
      subCategories,
    });
  } catch (error) {
    console.error("Product filters API error:", error);

    return NextResponse.json(
      { message: "Failed to fetch product filters" },
      { status: 500 }
    );
  }
}
    
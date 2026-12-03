


import connectToDatabase from "@/lib/mongodb";
import Product, { type ProductType } from "@/models/Product";
import type { ProductInput } from "@/lib/validations";

type GetProductsParams = {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: string;
  page?: number;
  limit?: number;
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getProducts(params: GetProductsParams = {}) {
  await connectToDatabase();

  const {
    search = "",
    category = "",
    subCategory = "",
    brand = "",
    minPrice = null,
    maxPrice = null,
    sortBy = "newest",
    page = 1,
    limit = 8,
  } = params;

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
    const priceFilter: {
      $gte?: number;
      $lte?: number;
    } = {};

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

  return {
    products,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
      limit,
    },
  };
}

export async function getActiveProductById(id: string) {
  await connectToDatabase();

  return Product.findOne({
    _id: id,
    isActive: true,
  }).lean();
}

export async function createProduct(input: ProductInput) {
  await connectToDatabase();

  return Product.create(input);
}

export async function updateProduct(
  id: string,
  input: ProductInput
) {
  await connectToDatabase();

  return Product.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });
}

export async function setProductActiveStatus(
  id: string,
  isActive: boolean
) {
  await connectToDatabase();

  return Product.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true }
  );
}

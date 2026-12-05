
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/useCartStore";

type Product = {
  _id: string;
  name: string;
  price: number;
  category: string;
  subCategory?: string;
  description: string;
  images: string[];
  stock: number;
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
};

type Filters = {
  search: string;
  category: string;
  subCategory: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
};

type Props = {
  initialProducts: Product[];
  initialPagination: Pagination;
  initialCategories: string[];
  initialBrands: string[];
  initialFilters: Filters;
};

export default function ProductListingClient({
  initialProducts,
  initialPagination,
  initialCategories,
  initialBrands,
  initialFilters,
}: Props) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories] = useState<string[]>(initialCategories);
  const [brands] = useState<string[]>(initialBrands);
  const [subCategories, setSubCategories] = useState<string[]>([]);
  const [filtersLoading, setFiltersLoading] = useState(false);

  const [search, setSearch] = useState(initialFilters.search);
  const [category, setCategory] = useState(initialFilters.category);
  const [subCategory, setSubCategory] = useState(
    initialFilters.subCategory
  );
  const [brand, setBrand] = useState(initialFilters.brand);
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
  const [sort, setSort] = useState(initialFilters.sort);

  const [appliedSearch, setAppliedSearch] = useState(
    initialFilters.search
  );
  const [appliedCategory, setAppliedCategory] = useState(
    initialFilters.category
  );
  const [appliedSubCategory, setAppliedSubCategory] = useState(
    initialFilters.subCategory
  );
  const [appliedBrand, setAppliedBrand] = useState(
    initialFilters.brand
  );
  const [appliedMinPrice, setAppliedMinPrice] = useState(
    initialFilters.minPrice
  );
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(
    initialFilters.maxPrice
  );
  const [appliedSort, setAppliedSort] = useState(initialFilters.sort);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const firstRender = useRef(true);

  const addToCart = useCartStore((state) => state.addToCart);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const wishlist = useCartStore((state) => state.wishlist);

  useEffect(() => {
    async function fetchSubCategories() {
      if (!category) {
        setSubCategories([]);
        return;
      }

      setFiltersLoading(true);

      try {
        const params = new URLSearchParams({ category });
        const response = await fetch(
          `/api/products/filters?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch subcategories");
        }

        const data = await response.json();
        setSubCategories(data.subCategories || []);
      } catch {
        setSubCategories([]);
        setError("Unable to load subcategories. Please try again.");
      } finally {
        setFiltersLoading(false);
      }
    }

    fetchSubCategories();
  }, [category]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "8",
          sort: appliedSort,
        });

        if (appliedSearch) params.set("search", appliedSearch);
        if (appliedCategory) params.set("category", appliedCategory);
        if (appliedSubCategory) {
          params.set("subCategory", appliedSubCategory);
        }
        if (appliedBrand) params.set("brand", appliedBrand);
        if (appliedMinPrice) params.set("minPrice", appliedMinPrice);
        if (appliedMaxPrice) params.set("maxPrice", appliedMaxPrice);

        const response = await fetch(`/api/products?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(data.products || []);
        setPagination(data.pagination);
      } catch {
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [
    page,
    appliedSearch,
    appliedCategory,
    appliedSubCategory,
    appliedBrand,
    appliedMinPrice,
    appliedMaxPrice,
    appliedSort,
  ]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0))
    ) {
      setError("Please enter valid non-negative prices.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setError("Minimum price cannot exceed maximum price.");
      return;
    }

    setError("");
    setPage(1);
    setAppliedSearch(search.trim());
    setAppliedCategory(category);
    setAppliedSubCategory(subCategory);
    setAppliedBrand(brand);
    setAppliedMinPrice(minPrice.trim());
    setAppliedMaxPrice(maxPrice.trim());
    setAppliedSort(sort);
  }

  return (
    <main className="min-h-screen bg-gray-50 px-8 py-12">
      <h1 className="mb-8 text-3xl font-bold text-gray-800">
        All Products
      </h1>

      <form
        onSubmit={handleSearch}
        className="mb-8 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-3"
      >
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="rounded-lg border px-4 py-2 outline-none focus:border-blue-500"
        />

        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value);
            setSubCategory("");
          }}
          className="rounded-lg border px-4 py-2"
        >
          <option value="">All Categories</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={subCategory}
          onChange={(event) => setSubCategory(event.target.value)}
          disabled={!category || subCategories.length === 0 || filtersLoading}
          className="rounded-lg border px-4 py-2 disabled:bg-gray-100 disabled:text-gray-400"
        >
          <option value="">All Subcategories</option>

          {subCategories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={brand}
          onChange={(event) => setBrand(event.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="">All Brands</option>

          {brands.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="newest">Newest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
        </select>

        <input
          type="number"
          min="0"
          placeholder="Minimum price (₹)"
          value={minPrice}
          onChange={(event) => setMinPrice(event.target.value)}
          className="rounded-lg border px-4 py-2"
        />

        <input
          type="number"
          min="0"
          placeholder="Maximum price (₹)"
          value={maxPrice}
          onChange={(event) => setMaxPrice(event.target.value)}
          className="rounded-lg border px-4 py-2"
        />

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
        >
          Apply Filters
        </button>
      </form>

      {loading ? (
        <p className="text-center text-gray-600">Loading products...</p>
      ) : error ? (
        <p className="text-center text-red-600">{error}</p>
      ) : products.length === 0 ? (
        <p className="text-gray-600">No products found.</p>
      ) : (
        <>
          <p className="mb-5 text-sm text-gray-500">
            Showing {products.length} of {pagination.totalProducts} products
          </p>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isWishlisted={wishlist.includes(product._id)}
                onAddToCart={() =>
                  addToCart({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    image: product.images?.[0] || "📦",
                    variant: "",
                    quantity: 1,
                  })
                }
                onToggleWishlist={() => toggleWishlist(product._id)}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={page <= 1}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-gray-700">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= pagination.totalPages}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function ProductCard({
  product,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
}: {
  product: Product;
  isWishlisted: boolean;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
}) {
  const images = (product.images || []).filter(
    (image) => typeof image === "string" && image.trim().length > 0
  );

  const [selectedImage, setSelectedImage] = useState(0);
  const [imageError, setImageError] = useState(false);

  const image = images[selectedImage];

  function previousImage() {
    setSelectedImage((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
    setImageError(false);
  }

  function nextImage() {
    setSelectedImage((current) =>
      current === images.length - 1 ? 0 : current + 1
    );
    setImageError(false);
  }

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="group relative">
        <Link href={`/products/${product._id}`}>
          <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
            {image && !imageError ? (
              <img
                key={image}
                src={image}
                alt={product.name}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <span className="text-5xl">📦</span>
                <span className="text-xs">Image unavailable</span>
              </div>
            )}
          </div>
        </Link>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous product image"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl shadow hover:bg-white"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next product image"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl shadow hover:bg-white"
            >
              ›
            </button>

            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
              {selectedImage + 1}/{images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((item, index) => (
            <button
              key={`${item}-${index}`}
              type="button"
              onClick={() => {
                setSelectedImage(index);
                setImageError(false);
              }}
              aria-label={`View product image ${index + 1}`}
              className={`h-10 w-10 shrink-0 overflow-hidden rounded-md border-2 ${
                selectedImage === index
                  ? "border-blue-600"
                  : "border-gray-200"
              }`}
            >
              <img
                src={item}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Link href={`/products/${product._id}`}>
        <h2 className="mt-4 font-semibold text-gray-800 hover:text-blue-600">
          {product.name}
        </h2>
      </Link>

      <p className="mt-1 text-sm text-gray-500">
        {product.category}
        {product.subCategory && ` / ${product.subCategory}`}
      </p>

      <p className="mt-2 font-bold text-blue-600">₹{product.price}</p>

      <div className="mt-4 flex gap-2">
        <button
          onClick={onAddToCart}
          disabled={product.stock <= 0}
          className="flex-1 rounded-lg bg-blue-600 py-2 text-sm text-white hover:bg-blue-700 disabled:bg-gray-400"
        >
          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>

        <button
          onClick={onToggleWishlist}
          aria-label="Toggle wishlist"
          className="rounded-lg border px-3 py-2"
        >
          {isWishlisted ? "❤️" : "🤍"}
        </button>
      </div>
    </div>
  );
}

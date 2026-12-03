
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: { name: string; options: string[] }[];
  isActive: boolean;
};

type ProductForm = {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  subCategory: string;
  brand: string;
  images: string;
};

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  subCategory: "",
  brand: "",
  images: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingVariants, setEditingVariants] = useState<
    Product["variants"]
  >([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  async function fetchProducts() {
    try {
      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingProduct(null);
    setEditingVariants([]);
  }

  function handleEdit(product: Product) {
    setEditingProduct(product);
    setEditingVariants(product.variants || []);

    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      subCategory: product.subCategory || "",
      brand: product.brand,
      images: (product.images || []).join(", "),
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const isEditing = Boolean(editingProduct);

      const response = await fetch(
        isEditing
          ? `/api/admin/products/${editingProduct!._id}`
          : "/api/admin/products",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            price: Number(form.price),
            stock: Number(form.stock),
            category: form.category,
            subCategory: form.subCategory,
            brand: form.brand,
            images: form.images
              .split(",")
              .map((image) => image.trim())
              .filter(Boolean),
            variants: editingVariants,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (isEditing
              ? "Failed to update product"
              : "Failed to create product")
        );
      }

      setMessage(
        isEditing
          ? "Product updated successfully."
          : "Product added successfully."
      );

      resetForm();
      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${product.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/products/${product._id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete product");
      }

      if (editingProduct?._id === product._id) {
        resetForm();
      }

      setMessage("Product deactivated successfully.");
      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    }
  }

  const activeProducts = products.filter((product) => product.isActive).length;
  const inactiveProducts = products.length - activeProducts;
  const lowStockProducts = products.filter(
    (product) => product.isActive && product.stock <= 5
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <span>Admin</span>
              <span className="text-slate-300">/</span>
              <span>Products</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Products
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your store inventory, product details and availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setError("");
              setMessage("");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <span className="text-lg leading-none">+</span>
            Add product
          </button>
        </div>

        {/* Notifications */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span className="font-bold">!</span>
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            <span className="font-bold">✓</span>
            <p>{message}</p>
          </div>
        )}

        {/* Overview cards */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total products"
            value={products.length}
            detail="All listed products"
            icon="▦"
          />
          <StatCard
            label="Active products"
            value={activeProducts}
            detail="Currently available"
            icon="✓"
          />
          <StatCard
            label="Low stock"
            value={lowStockProducts}
            detail="5 or fewer units"
            icon="!"
          />
          <StatCard
            label="Inactive products"
            value={inactiveProducts}
            detail="Deactivated products"
            icon="◷"
          />
        </section>

        {/* Product form */}
        <section
          id="product-form"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {editingProduct ? "Edit product" : "Add a new product"}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {editingProduct
                  ? "Update the details of your selected product."
                  : "Enter the information to add a product to your store."}
              </p>
            </div>

            {editingProduct && (
              <span className="w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                Editing product
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            <div>
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Basic information
              </h3>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField label="Product name" required>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Premium Cotton T-Shirt"
                    required
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Brand" required>
                  <input
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                    placeholder="Enter brand name"
                    required
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Category" required>
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Clothing"
                    required
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Subcategory">
                  <input
                    name="subCategory"
                    value={form.subCategory}
                    onChange={handleChange}
                    placeholder="e.g. T-Shirts"
                    className={inputClass}
                  />
                </FormField>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Pricing and inventory
              </h3>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField label="Price (₹)" required>
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Stock quantity" required>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    placeholder="Enter available quantity"
                    required
                    className={inputClass}
                  />
                </FormField>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-6">
              <h3 className="mb-4 text-sm font-semibold text-slate-800">
                Product content
              </h3>

              <div className="space-y-5">
                <FormField label="Description" required>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the product, its features and benefits..."
                    required
                    rows={4}
                    className={`${inputClass} resize-y`}
                  />
                </FormField>

                <FormField label="Product image URLs">
                  <input
                    name="images"
                    value={form.images}
                    onChange={handleChange}
                    placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    Separate multiple image URLs with commas.
                  </p>
                </FormField>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              {editingProduct && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? editingProduct
                    ? "Saving changes..."
                    : "Adding product..."
                  : editingProduct
                    ? "Save changes"
                    : "Create product"}
              </button>
            </div>
          </form>
        </section>

        {/* Product list */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                All products
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage your store inventory.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
              {products.length} products
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                ▦
              </div>
              <h3 className="font-semibold text-slate-800">
                No products yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add your first product using the form above.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-lg text-slate-400">
                                ▦
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-sm font-semibold text-slate-800">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {product.brand}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-700">
                          {product.category}
                        </div>
                        {product.subCategory && (
                          <div className="mt-1 text-xs text-slate-400">
                            {product.subCategory}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        ₹{product.price.toLocaleString("en-IN")}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`text-sm font-medium ${
                            product.stock <= 5
                              ? "text-amber-600"
                              : "text-slate-700"
                          }`}
                        >
                          {product.stock} units
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            product.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.isActive
                                ? "bg-emerald-500"
                                : "bg-slate-400"
                            }`}
                          />
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            Edit
                          </button>

                          {product.isActive && (
                            <button
                              type="button"
                              onClick={() => handleDelete(product)}
                              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-50"
                            >
                              Deactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="pb-3 text-center text-xs text-slate-400">
          ShopEase Admin · Product Management
        </p>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: number;
  detail: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-600">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

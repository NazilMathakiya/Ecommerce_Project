
"use client";

import { useEffect, useState, type FormEvent } from "react";

type Product = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  brand: string;
  isActive: boolean;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    subCategory: "",
    brand: "",
    images: "",
  });

  async function fetchProducts() {
    try {
      const response = await fetch("/api/admin/products");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch products");
      }

      setProducts(data.products);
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
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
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
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create product");
      }

      setMessage("Product added successfully!");

      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category: "",
        subCategory: "",
        brand: "",
        images: "",
      });

      await fetchProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-8 text-3xl font-bold">
        Admin - Manage Products
      </h1>

      <section className="mb-12 rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-bold">Add New Product</h2>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Product Name"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="brand"
            value={form.brand}
            onChange={handleChange}
            placeholder="Brand"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="Price"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            placeholder="Stock Quantity"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Category"
            required
            className="rounded-lg border p-3"
          />

          <input
            name="subCategory"
            value={form.subCategory}
            onChange={handleChange}
            placeholder="Subcategory"
            className="rounded-lg border p-3"
          />

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Product Description"
            required
            className="rounded-lg border p-3 md:col-span-2"
            rows={4}
          />

          <input
            name="images"
            value={form.images}
            onChange={handleChange}
            placeholder="Image URLs (separate multiple URLs with commas)"
            className="rounded-lg border p-3 md:col-span-2"
          />

          {error && (
            <p className="text-red-600 md:col-span-2">{error}</p>
          )}

          {message && (
            <p className="text-green-700 md:col-span-2">{message}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-black px-6 py-3 text-white disabled:opacity-50 md:col-span-2"
          >
            {saving ? "Adding Product..." : "Add Product"}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-5 text-xl font-bold">All Products</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p className="rounded-lg border p-6 text-center">
            No products found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-4">Product</th>
                  <th className="p-4">Brand</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-t">
                    <td className="p-4 font-medium">{product.name}</td>
                    <td className="p-4">{product.brand}</td>
                    <td className="p-4">{product.category}</td>
                    <td className="p-4">₹{product.price}</td>
                    <td className="p-4">{product.stock}</td>
                    <td className="p-4">
                      {product.isActive ? "Active" : "Inactive"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

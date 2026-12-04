
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import useCartStore from "@/store/useCartStore";
import { flushCartSync } from "@/lib/cartSync";
import { placeOrderAction } from "@/actions/order.actions";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations";

export default function CheckoutClient() {
  const router = useRouter();

  const cartItems = useCartStore((state) => state.cartItems);
  const clearCart = useCartStore((state) => state.clearCart);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
  });

  async function onSubmit(data: ShippingAddressInput) {
    setLoading(true);
    setError("");

    try {
      await flushCartSync();

      const result = await placeOrderAction(data);

      if (!result.success) {
        setError(result.message);
        return;
      }

      clearCart();
      router.push(`/orders/${result.orderId}/success`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 placeholder-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  if (cartItems.length === 0) {
    return (
      <main className="min-h-screen bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-4xl rounded-xl bg-white p-10 text-center shadow-sm">
          <h1 className="mb-4 text-3xl font-bold text-gray-800">
            Your cart is empty
          </h1>

          <Link href="/products" className="text-blue-600 hover:underline">
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-6 text-3xl font-bold text-gray-800">
          Checkout
        </h1>

        <div className="grid items-start gap-8 md:grid-cols-2">
          <section>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
            >
              <h2 className="mb-2 text-xl font-bold text-gray-800">
                Shipping Details
              </h2>

              <div>
                <input
                  {...register("name")}
                  placeholder="Full Name"
                  aria-label="Full Name"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.name?.message}
                </p>
              </div>

              <div>
                <input
                  {...register("phone")}
                  placeholder="10-digit Phone Number"
                  aria-label="Phone Number"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.phone?.message}
                </p>
              </div>

              <div>
                <textarea
                  {...register("address")}
                  placeholder="Full Address"
                  aria-label="Full Address"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.address?.message}
                </p>
              </div>

              <div>
                <input
                  {...register("city")}
                  placeholder="City"
                  aria-label="City"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.city?.message}
                </p>
              </div>

              <div>
                <input
                  {...register("state")}
                  placeholder="State"
                  aria-label="State"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.state?.message}
                </p>
              </div>

              <div>
                <input
                  {...register("postalCode")}
                  placeholder="6-digit PIN Code"
                  aria-label="PIN Code"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.postalCode?.message}
                </p>
              </div>

              <div>
                <input
                  {...register("country")}
                  placeholder="Country"
                  aria-label="Country"
                  defaultValue="India"
                  className={inputClass}
                />
                <p className="text-sm text-red-600" role="alert">
                  {errors.country?.message}
                </p>
              </div>

              <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                <p className="font-semibold text-gray-800">
                  Payment Method
                </p>
                <p className="text-gray-600">Cash on Delivery (COD)</p>
              </div>

              {error && (
                <p
                  className="rounded-lg bg-red-100 p-3 text-red-700"
                  role="alert"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Placing Order..." : "Place Order"}
              </button>
            </form>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-gray-800">
              Order Summary
            </h2>

            {cartItems.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="mb-4 flex justify-between gap-4"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {item.name}
                  </p>

                  <p className="text-sm text-gray-500">
                    Quantity: {item.quantity}
                    {item.variant && ` | ${item.variant}`}
                  </p>
                </div>

                <p className="font-medium text-gray-800">
                  ₹{item.price * item.quantity}
                </p>
              </div>
            ))}

            <div className="mt-5 border-t border-gray-200 pt-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>

              <div className="mt-2 flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>Free</span>
              </div>

              <div className="mt-4 flex justify-between text-lg font-bold text-gray-800">
                <span>Total</span>
                <span className="text-blue-600">₹{subtotal}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

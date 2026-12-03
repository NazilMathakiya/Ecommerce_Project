
"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import useCartStore from "@/store/useCartStore";
import {
  CART_DIRTY_KEY,
  CART_OWNER_KEY,
  flushCartSync,
  suspendCartSync,
} from "@/lib/cartSync";

export default function Navbar() {
  const { data: session, status } = useSession();

  const cartItems = useCartStore((state) => state.cartItems);
  const wishlist = useCartStore((state) => state.wishlist);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const isAdmin = session?.user?.role === "ADMIN";

  async function handleLogout() {
    // Save any pending cart change (for example a just-removed product)
    // to MongoDB before the session ends.
    await flushCartSync();

    // Stop saving so the emptied client cart is never written to MongoDB.
    const resumeCartSync = suspendCartSync();

    const previousItems = useCartStore.getState().cartItems;
    const previousOwner = localStorage.getItem(CART_OWNER_KEY);

    // Clear the logged-in user's cart from the client only.
    useCartStore.setState({ cartItems: [] });
    localStorage.removeItem(CART_OWNER_KEY);
    localStorage.removeItem(CART_DIRTY_KEY);

    try {
      await signOut({ callbackUrl: "/login" });
    } catch {
      // Logout failed: restore the cart and saving.
      if (previousOwner) localStorage.setItem(CART_OWNER_KEY, previousOwner);
      useCartStore.setState({ cartItems: previousItems });
      resumeCartSync();
    }
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-8 py-5 shadow-sm">
      <Link
        href={isAdmin ? "/admin" : "/"}
        className="text-2xl font-bold text-blue-600"
      >
        ShopEase
      </Link>

      <div className="flex flex-wrap items-center gap-5 text-gray-700">
        {status === "loading" ? null : session ? (
          <>
            {isAdmin ? (
              <>
                <Link href="/admin" className="hover:text-blue-600">
                  Dashboard
                </Link>

                <Link href="/admin/products" className="hover:text-blue-600">
                  Manage Products
                </Link>

                <Link href="/admin/orders" className="hover:text-blue-600">
                  Manage Orders
                </Link>

                <Link href="/admin/revenue" className="hover:text-blue-600">
                  Revenue
                </Link>
              </>
            ) : (
              <>
                <Link href="/" className="hover:text-blue-600">
                  Home
                </Link>

                <Link href="/products" className="hover:text-blue-600">
                  Products
                </Link>

                <Link href="/wishlist" className="hover:text-blue-600">
                  Wishlist ({wishlist.length})
                </Link>

                <Link href="/cart" className="hover:text-blue-600">
                  Cart ({cartCount})
                </Link>

                <Link href="/orders" className="hover:text-blue-600">
                  My Orders
                </Link>
              </>
            )}

            <span className="font-medium text-gray-800">
              Hi, {session.user?.name}
            </span>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link href="/" className="hover:text-blue-600">
              Home
            </Link>

            <Link href="/products" className="hover:text-blue-600">
              Products
            </Link>

            <Link href="/cart" className="hover:text-blue-600">
              Cart ({cartCount})
            </Link>

            <Link href="/login" className="hover:text-blue-600">
              Login
            </Link>

            <Link
              href="/register"
              className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

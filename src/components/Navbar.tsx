
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import useCartStore from "@/store/useCartStore";
import {
  CART_DIRTY_KEY,
  CART_OWNER_KEY,
  flushCartSync,
  suspendCartSync,
} from "@/lib/cartSync";

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const cartItems = useCartStore((state) => state.cartItems);
  const wishlist = useCartStore((state) => state.wishlist);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const isAdmin = session?.user?.role === "ADMIN";
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  const showAdminNavbar = isAdmin && isAdminRoute;

  async function handleLogout() {
    await flushCartSync();

    const resumeCartSync = suspendCartSync();

    const previousItems = useCartStore.getState().cartItems;
    const previousOwner = localStorage.getItem(CART_OWNER_KEY);

    useCartStore.setState({ cartItems: [] });
    localStorage.removeItem(CART_OWNER_KEY);
    localStorage.removeItem(CART_DIRTY_KEY);

    try {
      await signOut({ callbackUrl: "/login" });
    } catch {
      if (previousOwner) {
        localStorage.setItem(CART_OWNER_KEY, previousOwner);
      }

      useCartStore.setState({ cartItems: previousItems });
      resumeCartSync();
    }
  }

  return (
    <>
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-8 py-5 shadow-sm">
        <Link
          href={showAdminNavbar ? "/admin" : "/"}
          className="flex items-center"
        >
          <Image
            src="/images/shopease-logo.svg"
            alt="ShopEase"
            width={220}
            height={64}
            priority
            className="h-10 w-auto"
          />
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-gray-700">
          {status === "loading" ? null : session ? (
            <>
              {showAdminNavbar ? (
                <>
                  <Link href="/admin" className="hover:text-blue-600">
                    Dashboard
                  </Link>

                  <Link
                    href="/admin/products"
                    className="hover:text-blue-600"
                  >
                    Manage Products
                  </Link>

                  <Link
                    href="/admin/orders"
                    className="hover:text-blue-600"
                  >
                    Manage Orders
                  </Link>

                  <Link
                    href="/admin/revenue"
                    className="hover:text-blue-600"
                  >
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

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Admin Panel
                    </Link>
                  )}
                </>
              )}

              <span className="font-medium text-gray-800">
                Hi, {session.user?.name}
              </span>

              <button
                onClick={() => setShowLogoutConfirm(true)}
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

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2
              id="logout-title"
              className="text-xl font-bold text-gray-900"
            >
              Confirm Logout
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Are you sure you want to logout?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  // Do not show the customer footer in admin pages.
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="mt-auto border-t border-gray-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row">
        <div className="text-center sm:text-left">
          <Link href="/" className="text-xl font-bold text-blue-600">
            ShopEase
          </Link>
          <p className="mt-1 text-sm text-gray-500">
            Your one-stop destination for online shopping.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
          <Link href="/about" className="hover:text-blue-600">
            About Us
          </Link>

          <Link href="/contact" className="hover:text-blue-600">
            Contact Us
          </Link>

          <Link href="/terms" className="hover:text-blue-600">
            Terms & Conditions
          </Link>
        </div>
      </div>

      <div className="border-t border-gray-100 py-4 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} ShopEase. All rights reserved.
      </div>
    </footer>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "My Orders", href: "/orders", icon: "▤" },
  { label: "My Profile", href: "/account", icon: "♙" },
  { label: "My Wishlist", href: "/wishlist", icon: "♡" },
];

export default function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="min-w-0 border-b border-gray-200 pb-4 md:border-b-0 md:border-r md:pb-0 md:pr-5">
      <div className="mb-4 hidden md:block">
        <h2 className="text-lg font-bold text-gray-900">
          My Account
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account
        </p>
      </div>

      <nav className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
        {navigation.map((item) => {
          const active =
            item.href === "/account"
              ? pathname === "/account"
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <span className="text-lg" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

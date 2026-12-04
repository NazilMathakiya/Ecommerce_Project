"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "My Orders", href: "/orders", icon: "▤" },
  { label: "Profile", href: "/account", icon: "♙" },
  { label: "Wishlist", href: "/wishlist", icon: "♡" },
];

export default function AccountSidebar() {
  const pathname = usePathname();

  return (
    <aside className="h-fit rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <h2 className="mb-4 px-3 text-lg font-bold text-gray-800">
        My Account
      </h2>

      <nav className="space-y-1">
        {navigation.map((item) => {
          const active =
            item.href === "/account"
              ? pathname === "/account"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
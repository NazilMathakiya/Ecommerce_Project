
"use client";

import { SessionProvider } from "next-auth/react";
import CartSync from "@/components/CartSync";
import WishlistSync from "@/components/WishlistSync";

type ProvidersProps = {
  children: React.ReactNode;
};

export default function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <CartSync />
      <WishlistSync />
      {children}
    </SessionProvider>
  );
}

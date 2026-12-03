
"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";

import {
  clearLocalCartIfOwned,
  startCartSync,
} from "@/lib/cartSync";

export default function CartSync() {
  const { data: session, status } = useSession();
  const userId = session?.user?.id ?? "";

  useEffect(() => {
    if (status === "loading") return;

    if (status === "authenticated" && userId) {
      // Merges the guest cart, loads the database cart and keeps both in sync.
      return startCartSync(userId);
    }

    // Logged out (this also runs after the full page reload that signOut
    // performs): drop the previous user's cart from the client only.
    clearLocalCartIfOwned();
  }, [status, userId]);

  return null;
}

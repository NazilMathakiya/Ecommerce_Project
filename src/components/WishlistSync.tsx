
"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import useCartStore from "@/store/useCartStore";

export default function WishlistSync() {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status !== "authenticated" || !session?.user?.id) {
      return;
    }

    let active = true;
    let unsubscribe = () => {};
    let syncQueue: Promise<void> = Promise.resolve();

    async function syncWishlist() {
      try {
        const response = await fetch("/api/wishlist");

        if (!response.ok) {
          throw new Error("Failed to fetch wishlist");
        }

        const data = await response.json();

        if (!active) return;

        const databaseWishlist: string[] = data.wishlist.map(
          (product: { _id: string }) => product._id
        );

        const guestWishlist = useCartStore.getState().wishlist;

        const mergedWishlist = Array.from(
          new Set([...databaseWishlist, ...guestWishlist])
        );

        // Save guest wishlist products to the database.
        for (const productId of guestWishlist) {
          if (!databaseWishlist.includes(productId)) {
            const saveResponse = await fetch("/api/wishlist", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ productId }),
            });

            if (!saveResponse.ok) {
              throw new Error("Failed to save guest wishlist");
            }
          }
        }

        if (!active) return;

        useCartStore.setState({ wishlist: mergedWishlist });

        // Synchronize future wishlist changes.
        unsubscribe = useCartStore.subscribe((state, previousState) => {
          const added = state.wishlist.filter(
            (id) => !previousState.wishlist.includes(id)
          );

          const removed = previousState.wishlist.filter(
            (id) => !state.wishlist.includes(id)
          );

          syncQueue = syncQueue.then(async () => {
            for (const productId of added) {
              const saveResponse = await fetch("/api/wishlist", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ productId }),
              });

              if (!saveResponse.ok) {
                throw new Error("Failed to add wishlist product");
              }
            }

            for (const productId of removed) {
              const deleteResponse = await fetch("/api/wishlist", {
                method: "DELETE",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ productId }),
              });

              if (!deleteResponse.ok) {
                throw new Error("Failed to remove wishlist product");
              }
            }
          }).catch((error) => {
            console.error("Wishlist sync error:", error);
          });
        });

        console.log("Wishlist synchronized successfully.");
      } catch (error) {
        console.error("Wishlist synchronization error:", error);
      }
    }

    syncWishlist();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [session?.user?.id, status]);

  return null;
}

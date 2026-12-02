
"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

import useCartStore, { type CartItem } from "@/store/useCartStore";

const SYNCED_USER_KEY = "shopease-cart-synced-user";
const DIRTY_USER_KEY = "shopease-cart-dirty-user";
const LOGGING_OUT_KEY = "shopease-cart-logging-out";

type DatabaseCartItem = {
  product: {
    _id: string;
    name: string;
    price: number;
    images?: string[];
  } | null;
  variant: string;
  quantity: number;
};

function mergeCartItems(
  databaseItems: CartItem[],
  guestItems: CartItem[]
): CartItem[] {
  const merged = databaseItems.map((item) => ({ ...item }));

  guestItems.forEach((guestItem) => {
    const existingIndex = merged.findIndex(
      (item) =>
        item.productId === guestItem.productId &&
        item.variant === guestItem.variant
    );

    if (existingIndex >= 0) {
      merged[existingIndex] = {
        ...merged[existingIndex],
        quantity:
          merged[existingIndex].quantity + guestItem.quantity,
      };
    } else {
      merged.push({ ...guestItem });
    }
  });

  return merged;
}

function haveSameCartItems(
  first: CartItem[],
  second: CartItem[]
): boolean {
  const signature = (items: CartItem[]) =>
    JSON.stringify(
      items
        .map(({ productId, variant, quantity }) => ({
          productId,
          variant,
          quantity,
        }))
        .sort((a, b) =>
          `${a.productId}-${a.variant}`.localeCompare(
            `${b.productId}-${b.variant}`
          )
        )
    );

  return signature(first) === signature(second);
}

export default function CartSync() {
  const { data: session, status } = useSession();

  const previousUserId = useRef<string | null>(null);

  // Handle logout and account switching.
  useEffect(() => {
    const currentUserId =
      status === "authenticated"
        ? session?.user?.id ?? null
        : null;

    if (currentUserId) {
      if (
        previousUserId.current &&
        previousUserId.current !== currentUserId
      ) {
        useCartStore.setState({ cartItems: [] });

        localStorage.removeItem(SYNCED_USER_KEY);
        localStorage.removeItem(DIRTY_USER_KEY);
      }

      previousUserId.current = currentUserId;
      return;
    }

    if (
      status === "unauthenticated" &&
      previousUserId.current
    ) {
      // Clear local cart without deleting the MongoDB cart.
      useCartStore.setState({ cartItems: [] });

      localStorage.removeItem(SYNCED_USER_KEY);
      localStorage.removeItem(DIRTY_USER_KEY);
      localStorage.removeItem(LOGGING_OUT_KEY);

      previousUserId.current = null;
    }
  }, [session?.user?.id, status]);

  // Synchronize cart after login.
  useEffect(() => {
    const userId = session?.user?.id ?? "";

    if (status !== "authenticated" || !userId) return;

    let active = true;
    let initialized = false;

    let saveTimer: ReturnType<typeof setTimeout> | undefined;
    let saveQueue: Promise<void> = Promise.resolve();

    let unsubscribe = () => {};

    async function updateDatabaseCart(items: CartItem[]) {
      const response = await fetch("/api/cart", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            variant: item.variant,
            quantity: item.quantity,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save cart to MongoDB");
      }
    }

    function saveCart() {
      if (localStorage.getItem(LOGGING_OUT_KEY) === "true") {
        return saveQueue;
      }

      const itemsToSave = [
        ...useCartStore.getState().cartItems,
      ];

      saveQueue = saveQueue
        .then(async () => {
          if (
            !active ||
            localStorage.getItem(LOGGING_OUT_KEY) === "true"
          ) {
            return;
          }

          await updateDatabaseCart(itemsToSave);

          if (!active) return;

          const currentItems =
            useCartStore.getState().cartItems;

          if (haveSameCartItems(itemsToSave, currentItems)) {
            localStorage.removeItem(DIRTY_USER_KEY);
          }
        })
        .catch((error) => {
          console.error("Cart save error:", error);
        });

      return saveQueue;
    }

    async function syncCart() {
      try {
        // Capture guest cart before fetching database cart.
        const guestItems = [
          ...useCartStore.getState().cartItems,
        ];

        const response = await fetch("/api/cart");

        if (!response.ok) {
          throw new Error("Failed to fetch database cart");
        }

        const data = (await response.json()) as {
          cart: {
            items: DatabaseCartItem[];
          } | null;
        };

        if (!active) return;

        const databaseItems: CartItem[] = (
          data.cart?.items ?? []
        )
          .filter(
            (item): item is DatabaseCartItem & {
              product: NonNullable<DatabaseCartItem["product"]>;
            } => item.product !== null
          )
          .map((item) => ({
            productId: item.product._id,
            name: item.product.name,
            price: item.product.price,
            image: item.product.images?.[0] || "📦",
            variant: item.variant,
            quantity: item.quantity,
          }));

        const syncedUserId =
          localStorage.getItem(SYNCED_USER_KEY);

        const dirtyUserId =
          localStorage.getItem(DIRTY_USER_KEY);

        let finalItems: CartItem[];

        if (syncedUserId === userId) {
          if (dirtyUserId === userId) {
            finalItems = [
              ...useCartStore.getState().cartItems,
            ];

            await updateDatabaseCart(finalItems);
          } else {
            finalItems = databaseItems;
          }
        } else {
          // First login: merge database and guest carts.
          finalItems = mergeCartItems(
            databaseItems,
            guestItems
          );

          await updateDatabaseCart(finalItems);

          if (!active) return;

          localStorage.setItem(SYNCED_USER_KEY, userId);
          localStorage.removeItem(DIRTY_USER_KEY);
        }

        if (!active) return;

        useCartStore.setState({
          cartItems: finalItems,
        });

        localStorage.removeItem(DIRTY_USER_KEY);

        initialized = true;

        unsubscribe = useCartStore.subscribe(
          (state, previousState) => {
            if (state.cartItems === previousState.cartItems) {
              return;
            }

            if (!initialized || !active) return;

            // Do not save the empty cart during logout.
            if (
              localStorage.getItem(LOGGING_OUT_KEY) === "true"
            ) {
              return;
            }

            localStorage.setItem(DIRTY_USER_KEY, userId);

            if (saveTimer) {
              clearTimeout(saveTimer);
            }

            saveTimer = setTimeout(() => {
              saveCart();
            }, 500);
          }
        );

        console.log("Cart synchronized successfully.");
        console.log("Guest items:", guestItems);
        console.log("Database items:", databaseItems);
        console.log("Final cart:", finalItems);
      } catch (error) {
        console.error("Cart synchronization error:", error);
      }
    }

    syncCart();

    return () => {
      active = false;
      initialized = false;

      unsubscribe();

      if (saveTimer) {
        clearTimeout(saveTimer);
      }
    };
  }, [session?.user?.id, status]);

  return null;
}

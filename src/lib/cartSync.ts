import useCartStore, { type CartItem } from "@/store/useCartStore";

/**
 * Cart synchronisation between the Zustand store (localStorage) and MongoDB.
 *
 * localStorage keys
 * - CART_OWNER_KEY : id of the user whose cart the local store currently holds.
 *                    Missing => the local store holds a GUEST cart.
 * - CART_DIRTY_KEY : id of the user whose local cart has changes that are not
 *                    yet confirmed saved in MongoDB.
 *
 * Rules
 * 1. Guest cart (no owner)  -> merged into the database cart (quantities add up).
 * 2. Own cart, dirty        -> local cart wins and is saved.
 * 3. Own cart, clean        -> database cart wins (it is the source of truth).
 * 4. Edits made while the first GET is in flight count as "dirty", so the
 *    GET response can never overwrite them.
 * 5. Every save sends the LATEST store state, one request at a time, so an
 *    older snapshot can never overwrite a newer one.
 */

export const CART_OWNER_KEY = "shopease-cart-owner";
export const CART_DIRTY_KEY = "shopease-cart-dirty-user";

// Keys used by the previous implementation.
const LEGACY_SYNCED_KEY = "shopease-cart-synced-user";
const LEGACY_LOGGING_OUT_KEY = "shopease-cart-logging-out";

const SAVE_DELAY_MS = 300;
const INITIAL_FETCH_ATTEMPTS = 3;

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

type Engine = {
  flush: () => Promise<void>;
  suspend: () => () => void;
};

let activeEngine: Engine | null = null;

/* ------------------------------------------------------------------ */
/* Pure helpers                                                        */
/* ------------------------------------------------------------------ */

export function mergeCartItems(
  baseItems: CartItem[],
  extraItems: CartItem[]
): CartItem[] {
  const merged = baseItems.map((item) => ({ ...item }));

  extraItems.forEach((extra) => {
    const index = merged.findIndex(
      (item) =>
        item.productId === extra.productId && item.variant === extra.variant
    );

    if (index >= 0) {
      merged[index] = {
        ...merged[index],
        quantity: merged[index].quantity + extra.quantity,
      };
    } else {
      merged.push({ ...extra });
    }
  });

  return merged;
}

export function cartSignature(items: CartItem[]): string {
  return JSON.stringify(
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
}

/* ------------------------------------------------------------------ */
/* API helpers                                                         */
/* ------------------------------------------------------------------ */

async function fetchDatabaseCart(): Promise<CartItem[]> {
  const response = await fetch("/api/cart", { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to fetch database cart");
  }

  const data = (await response.json()) as {
    cart: { items: DatabaseCartItem[] } | null;
  };

  return (data.cart?.items ?? [])
    .filter(
      (
        item
      ): item is DatabaseCartItem & {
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
}

function putDatabaseCart(items: CartItem[], keepalive = false) {
  return fetch("/api/cart", {
    method: "PUT",
    cache: "no-store",
    keepalive,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((item) => ({
        productId: item.productId,
        variant: item.variant,
        quantity: item.quantity,
      })),
    }),
  });
}

/* ------------------------------------------------------------------ */
/* Engine                                                              */
/* ------------------------------------------------------------------ */

/** Starts syncing for a logged-in user. Returns a function that stops it. */
export function startCartSync(userId: string): () => void {
  const store = useCartStore;

  let stopped = false;
  let ready = false;
  let suspended = false;
  let changedBeforeReady = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let queue: Promise<void> = Promise.resolve();

  const owner = () => localStorage.getItem(CART_OWNER_KEY);
  const isDirty = () => localStorage.getItem(CART_DIRTY_KEY) === userId;

  /* ---- migrate keys left by the previous implementation ---- */
  const legacyLoggingOut =
    localStorage.getItem(LEGACY_LOGGING_OUT_KEY) === "true";
  const legacySynced = localStorage.getItem(LEGACY_SYNCED_KEY);

  if (owner() === null && legacySynced === userId && !legacyLoggingOut) {
    // Old build had already loaded this user's cart into the store.
    localStorage.setItem(CART_OWNER_KEY, userId);
  }
  localStorage.removeItem(LEGACY_SYNCED_KEY);
  localStorage.removeItem(LEGACY_LOGGING_OUT_KEY);

  /* ---- the store holds ANOTHER user's cart: never merge it ---- */
  const currentOwner = owner();
  if (currentOwner && currentOwner !== userId) {
    store.setState({ cartItems: [] });
    localStorage.removeItem(CART_OWNER_KEY);
    localStorage.removeItem(CART_DIRTY_KEY);
  }

  function markDirty() {
    if (owner() === userId) {
      localStorage.setItem(CART_DIRTY_KEY, userId);
    }
  }

  function schedule(delay = SAVE_DELAY_MS) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      void save();
    }, delay);
  }

  function save(): Promise<void> {
    queue = queue
      .then(async () => {
        if (stopped || suspended) return;

        // Read the LATEST state when the request is made, not when it was
        // scheduled, so an older snapshot can never win.
        const items = store.getState().cartItems;
        const signature = cartSignature(items);

        const response = await putDatabaseCart(items);
        if (!response.ok) throw new Error("Failed to save cart to MongoDB");

        if (
          !stopped &&
          cartSignature(store.getState().cartItems) === signature
        ) {
          localStorage.removeItem(CART_DIRTY_KEY);
        }
      })
      .catch((error) => {
        console.error("Cart save error:", error);
        if (!stopped && !suspended) schedule(3000); // retry later
      });

    return queue;
  }

  /* ---- track every change from the very first moment ---- */
  const unsubscribe = store.subscribe((state, previous) => {
    if (state.cartItems === previous.cartItems) return;
    if (stopped || suspended) return;

    markDirty();

    if (!ready) {
      changedBeforeReady = true; // GET response must not overwrite this
      return;
    }

    schedule();
  });

  /* ---- flush unsaved changes if the tab is closed / refreshed ---- */
  function flushWithKeepalive() {
    if (!ready || stopped || suspended || !timer) return;

    clearTimeout(timer);
    timer = undefined;

    void putDatabaseCart(store.getState().cartItems, true).catch(() => {
      /* dirty flag stays set; next load saves again */
    });
  }

  const onVisibility = () => {
    if (document.visibilityState === "hidden") flushWithKeepalive();
  };

  window.addEventListener("pagehide", flushWithKeepalive);
  document.addEventListener("visibilitychange", onVisibility);

  /* ---- initial reconcile ---- */
  async function initialSync() {
    let databaseItems: CartItem[] | null = null;

    for (let attempt = 0; attempt < INITIAL_FETCH_ATTEMPTS; attempt++) {
      try {
        databaseItems = await fetchDatabaseCart();
        break;
      } catch (error) {
        console.error("Cart fetch error:", error);
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * (attempt + 1))
        );
        if (stopped) return;
      }
    }

    if (stopped) return; // outdated response: ignore it
    if (!databaseItems) return; // stay read-only; database cart is untouched

    // From here until setState there is NO await, so nothing can interleave.
    const localItems = store.getState().cartItems;
    const ownsLocalCart = owner() === userId;

    let finalItems: CartItem[];
    let needsSave: boolean;

    if (!ownsLocalCart) {
      // Guest cart (may be empty) + database cart.
      finalItems = mergeCartItems(databaseItems, localItems);
      needsSave = localItems.length > 0;
    } else if (isDirty() || changedBeforeReady) {
      finalItems = localItems;
      needsSave = true;
    } else {
      finalItems = databaseItems;
      needsSave = false;
    }

    localStorage.setItem(CART_OWNER_KEY, userId);

    if (needsSave) {
      localStorage.setItem(CART_DIRTY_KEY, userId);
    } else {
      localStorage.removeItem(CART_DIRTY_KEY);
    }

    if (finalItems !== localItems) {
      store.setState({ cartItems: finalItems });
    }

    ready = true;

    if (needsSave) schedule(0);
  }

  const initPromise = initialSync();

  const engine: Engine = {
    async flush() {
      await initPromise;

      if (timer) {
        clearTimeout(timer);
        timer = undefined;
        void save();
      }

      await queue;
    },
    suspend() {
      suspended = true;
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
      return () => {
        suspended = false;
      };
    },
  };

  activeEngine = engine;

  return () => {
    stopped = true;
    unsubscribe();

    if (timer) clearTimeout(timer);

    window.removeEventListener("pagehide", flushWithKeepalive);
    document.removeEventListener("visibilitychange", onVisibility);

    if (activeEngine === engine) activeEngine = null;
  };
}

/**
 * Called when the session ends. If the local store still holds a logged-in
 * user's cart, remove it from the client only. MongoDB is never touched.
 */
export function clearLocalCartIfOwned(): void {
  if (localStorage.getItem(CART_OWNER_KEY)) {
    useCartStore.setState({ cartItems: [] });
    localStorage.removeItem(CART_OWNER_KEY);
    localStorage.removeItem(CART_DIRTY_KEY);
  }

  // Remove flags that the previous implementation could leave behind forever.
  localStorage.removeItem(LEGACY_SYNCED_KEY);
  localStorage.removeItem(LEGACY_LOGGING_OUT_KEY);
}

/** Waits until every pending cart change has been saved to MongoDB. */
export async function flushCartSync(): Promise<void> {
  await activeEngine?.flush();
}

/**
 * Stops all saving (in memory only, so it can never get "stuck" across page
 * loads). Returns a function that resumes saving.
 */
export function suspendCartSync(): () => void {
  return activeEngine ? activeEngine.suspend() : () => {};
}

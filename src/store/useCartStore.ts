
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
};

type CartStore = {
  cartItems: CartItem[];
  wishlist: string[];

  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, variant: string) => void;
  updateQuantity: (
    productId: string,
    variant: string,
    quantity: number
  ) => void;
  clearCart: () => void;
  mergeCartItems: (items: CartItem[]) => void;

  toggleWishlist: (productId: string) => void;
};

const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cartItems: [],
      wishlist: [],

      addToCart: (item) =>
        set((state) => {
          const existingItem = state.cartItems.find(
            (cartItem) =>
              cartItem.productId === item.productId &&
              cartItem.variant === item.variant
          );

          if (existingItem) {
            return {
              cartItems: state.cartItems.map((cartItem) =>
                cartItem.productId === item.productId &&
                cartItem.variant === item.variant
                  ? {
                      ...cartItem,
                      quantity: cartItem.quantity + item.quantity,
                    }
                  : cartItem
              ),
            };
          }

          return {
            cartItems: [...state.cartItems, item],
          };
        }),

      removeFromCart: (productId, variant) =>
        set((state) => ({
          cartItems: state.cartItems.filter(
            (item) =>
              item.productId !== productId || item.variant !== variant
          ),
        })),

      updateQuantity: (productId, variant, quantity) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.productId === productId && item.variant === variant
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          ),
        })),

      clearCart: () => set({ cartItems: [] }),

      mergeCartItems: (items) =>
        set((state) => {
          const mergedItems = [...state.cartItems];

          items.forEach((newItem) => {
            const existingIndex = mergedItems.findIndex(
              (item) =>
                item.productId === newItem.productId &&
                item.variant === newItem.variant
            );

            if (existingIndex >= 0) {
              mergedItems[existingIndex] = {
                ...mergedItems[existingIndex],
                quantity:
                  mergedItems[existingIndex].quantity + newItem.quantity,
              };
            } else {
              mergedItems.push(newItem);
            }
          });

          return { cartItems: mergedItems };
        }),

      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),
    }),
    {
      name: "ecommerce-store",
    }
  )
);

export default useCartStore;

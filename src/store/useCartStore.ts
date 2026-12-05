
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock?: number;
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
  setItemStock: (productId: string, stock: number) => void;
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

          const availableStock =
            typeof item.stock === "number"
              ? item.stock
              : existingItem?.stock;

          if (typeof availableStock === "number") {
            if (availableStock <= 0) {
              return { cartItems: state.cartItems };
            }

            if (existingItem) {
              return {
                cartItems: state.cartItems.map((cartItem) =>
                  cartItem.productId === item.productId &&
                  cartItem.variant === item.variant
                    ? {
                        ...cartItem,
                        stock: availableStock,
                        quantity: Math.min(
                          availableStock,
                          cartItem.quantity + item.quantity
                        ),
                      }
                    : cartItem
                ),
              };
            }

            return {
              cartItems: [
                ...state.cartItems,
                {
                  ...item,
                  stock: availableStock,
                  quantity: Math.min(item.quantity, availableStock),
                },
              ],
            };
          }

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
              ? {
                  ...item,
                  quantity:
                    typeof item.stock === "number" && item.stock > 0
                      ? Math.min(item.stock, Math.max(1, quantity))
                      : Math.max(1, quantity),
                }
              : item
          ),
        })),

      setItemStock: (productId, stock) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.productId === productId
              ? {
                  ...item,
                  stock,
                  quantity:
                    stock > 0
                      ? Math.min(item.quantity, stock)
                      : item.quantity,
                }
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
              const existingItem = mergedItems[existingIndex];
              const stock =
                typeof newItem.stock === "number"
                  ? newItem.stock
                  : existingItem.stock;

              mergedItems[existingIndex] = {
                ...existingItem,
                stock,
                quantity:
                  typeof stock === "number" && stock > 0
                    ? Math.min(
                        stock,
                        existingItem.quantity + newItem.quantity
                      )
                    : existingItem.quantity,
              };
            } else {
              mergedItems.push({
                ...newItem,
                quantity:
                  typeof newItem.stock === "number" && newItem.stock > 0
                    ? Math.min(newItem.quantity, newItem.stock)
                    : newItem.quantity,
              });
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

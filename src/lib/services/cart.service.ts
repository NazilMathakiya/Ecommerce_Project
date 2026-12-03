
import connectToDatabase from "@/lib/mongodb";
import Cart from "@/models/Cart";

type CartItemInput = {
  productId: string;
  variant: string;
  quantity: number;
};

export async function getUserCart(userId: string) {
  await connectToDatabase();

  const cart = await Cart.findOne({
    user: userId,
  }).populate("items.product");

  return cart ?? null;
}

export async function updateUserCart(
  userId: string,
  cartItems: CartItemInput[]
) {
  await connectToDatabase();

  const items = cartItems.map((item) => ({
    product: item.productId,
    variant: item.variant,
    quantity: item.quantity,
  }));

  const cart = await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items } },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return cart;
}

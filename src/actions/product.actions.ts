
"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

import authOptions from "@/lib/authOptions";
import { productSchema } from "@/lib/validations";
import {
  createProduct,
  updateProduct,
  setProductActiveStatus,
} from "@/lib/services/product.service";

type ActionResult = {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
};

async function checkAdmin(): Promise<boolean> {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "ADMIN";
}

function refreshProductPages() {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories", "layout");
  revalidatePath("/admin/products");
}

export async function createProductAction(
  input: unknown
): Promise<ActionResult> {
  try {
    if (!(await checkAdmin())) {
      return { success: false, message: "Admin access required." };
    }

    const validation = productSchema.safeParse(input);

    if (!validation.success) {
      return {
        success: false,
        message: "Please correct the product details.",
        fieldErrors: validation.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      };
    }

    await createProduct(validation.data);

    refreshProductPages();

    return {
      success: true,
      message: "Product created successfully.",
    };
  } catch (error) {
    console.error("Create product action error:", error);

    return {
      success: false,
      message: "Unable to create product. Please try again.",
    };
  }
}

export async function updateProductAction(
  id: string,
  input: unknown
): Promise<ActionResult> {
  try {
    if (!(await checkAdmin())) {
      return { success: false, message: "Admin access required." };
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { success: false, message: "Invalid product ID." };
    }

    const validation = productSchema.safeParse(input);

    if (!validation.success) {
      return {
        success: false,
        message: "Please correct the product details.",
        fieldErrors: validation.error.flatten().fieldErrors as Record<
          string,
          string[]
        >,
      };
    }

    const product = await updateProduct(id, validation.data);

    if (!product) {
      return { success: false, message: "Product not found." };
    }

    refreshProductPages();

    return {
      success: true,
      message: "Product updated successfully.",
    };
  } catch (error) {
    console.error("Update product action error:", error);

    return {
      success: false,
      message: "Unable to update product. Please try again.",
    };
  }
}

export async function deactivateProductAction(
  id: string
): Promise<ActionResult> {
  try {
    if (!(await checkAdmin())) {
      return { success: false, message: "Admin access required." };
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { success: false, message: "Invalid product ID." };
    }

    const product = await setProductActiveStatus(id, false);

    if (!product) {
      return { success: false, message: "Product not found." };
    }

    refreshProductPages();

    return {
      success: true,
      message: "Product deactivated successfully.",
    };
  } catch (error) {
    console.error("Deactivate product action error:", error);

    return {
      success: false,
      message: "Unable to deactivate product. Please try again.",
    };
  }
}

export async function activateProductAction(
  id: string
): Promise<ActionResult> {
  try {
    if (!(await checkAdmin())) {
      return { success: false, message: "Admin access required." };
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return { success: false, message: "Invalid product ID." };
    }

    const product = await setProductActiveStatus(id, true);

    if (!product) {
      return { success: false, message: "Product not found." };
    }

    refreshProductPages();

    return {
      success: true,
      message: "Product activated successfully.",
    };
  } catch (error) {
    console.error("Activate product action error:", error);

    return {
      success: false,
      message: "Unable to activate product. Please try again.",
    };
  }
}

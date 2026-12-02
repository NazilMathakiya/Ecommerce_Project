
import { z } from "zod";

// Registration validation
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email"),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters"),
});

// Login validation
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email"),

  password: z
    .string()
    .min(1, "Password is required"),
});

// Shipping address validation
export const shippingAddressSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a valid 10-digit phone number"),
  address: z.string().trim().min(5, "Enter your full address"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  postalCode: z.string().trim().regex(/^[0-9]{6}$/, "Enter a valid 6-digit PIN code"),
  country: z.string().trim().min(2, "Country is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

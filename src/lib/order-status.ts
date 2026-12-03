
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REJECTED"
  | "RETURN_REQUESTED"
  | "RETURNED"
  | "RETURN_REJECTED";

export type OrderRole = "USER" | "ADMIN";

export const ORDER_TRANSITIONS: Record<
  OrderStatus,
  Partial<Record<OrderRole, OrderStatus[]>>
> = {
  PENDING: {
    USER: ["CANCELLED"],
    ADMIN: ["CONFIRMED", "REJECTED", "CANCELLED"],
  },
  CONFIRMED: {
    USER: ["CANCELLED"],
    ADMIN: ["SHIPPED", "REJECTED", "CANCELLED"],
  },
  SHIPPED: {
    ADMIN: ["DELIVERED"],
  },
  DELIVERED: {
    USER: ["RETURN_REQUESTED"],
  },
  CANCELLED: {},
  REJECTED: {},
  RETURN_REQUESTED: {
    ADMIN: ["RETURNED", "RETURN_REJECTED"],
  },
  RETURNED: {},
  RETURN_REJECTED: {},
};

// Support old orders created before this workflow update.
export function normalizeOrderStatus(status: string): OrderStatus | null {
  if (status === "PLACED") return "PENDING";

  const statuses: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
    "REJECTED",
    "RETURN_REQUESTED",
    "RETURNED",
    "RETURN_REJECTED",
  ];

  return statuses.includes(status as OrderStatus)
    ? (status as OrderStatus)
    : null;
}

export function canTransitionOrder(
  currentStatus: string,
  nextStatus: OrderStatus,
  role: OrderRole
): boolean {
  const normalized = normalizeOrderStatus(currentStatus);

  if (!normalized) return false;

  return (
    ORDER_TRANSITIONS[normalized][role]?.includes(nextStatus) ?? false
  );
}

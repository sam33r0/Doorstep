// Detects cash-on-delivery orders from a Shopify orders/create webhook payload.
//
// Shopify's built-in COD manual payment method shows up in the order's
// payment_gateway_names as "Cash on Delivery (COD)". Merchants can also add
// custom manual methods with their own names, so we match on a few common
// spellings rather than one exact string.

export type OrderWebhookPayload = {
  id: number;
  admin_graphql_api_id?: string;
  name?: string; // e.g. "#1001"
  payment_gateway_names?: string[] | null;
  financial_status?: string | null;
  total_price?: string;
  currency?: string;
  test?: boolean;
};

const COD_PATTERNS: RegExp[] = [
  /cash\s*on\s*delivery/i,
  /\bcod\b/i,
  /pay\s*on\s*delivery/i,
];

export function isCodGatewayName(name: string): boolean {
  return COD_PATTERNS.some((re) => re.test(name));
}

export function isCodOrder(order: OrderWebhookPayload): boolean {
  const names = order.payment_gateway_names ?? [];
  return names.some((n) => typeof n === "string" && isCodGatewayName(n));
}

export type OrderSummary = {
  orderId: string;
  orderName: string | null;
  gateways: string[];
  isCod: boolean;
  total: string | null;
  currency: string | null;
  test: boolean;
};

// Summary safe to log: no customer name, phone, email or address.
export function summarizeOrder(order: OrderWebhookPayload): OrderSummary {
  return {
    orderId: order.admin_graphql_api_id ?? String(order.id),
    orderName: order.name ?? null,
    gateways: order.payment_gateway_names ?? [],
    isCod: isCodOrder(order),
    total: order.total_price ?? null,
    currency: order.currency ?? null,
    test: Boolean(order.test),
  };
}

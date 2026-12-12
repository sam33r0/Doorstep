// Route: POST /webhooks/orders/create
// Follows the pattern of the template's own webhooks.app.uninstalled.tsx.
// Keep this route outside the /app layout so App Bridge auth doesn't run on it.
import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { summarizeOrder, type OrderWebhookPayload } from "../lib/cod.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  // Verifies the HMAC signature; throws a 401 response if it's not from Shopify.
  const { shop, topic, payload } = await authenticate.webhook(request);

  const summary = summarizeOrder(payload as OrderWebhookPayload);
  console.log(
    `[${topic}] ${shop} order ${summary.orderName ?? summary.orderId} ` +
      `gateways=${JSON.stringify(summary.gateways)} cod=${summary.isCod}`,
  );

  if (summary.isCod) {
    // SAM-10 hooks in here: send the WhatsApp confirm-or-cancel message.
  }

  // Answer fast; Shopify retries deliveries that don't get a 2xx in time.
  return new Response();
};

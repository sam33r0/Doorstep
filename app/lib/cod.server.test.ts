import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isCodOrder, summarizeOrder } from "./cod.server.ts";

const base = { id: 820982911946154500, name: "#1001", total_price: "499.00", currency: "INR" };

describe("isCodOrder", () => {
  it("flags Shopify's built-in COD method", () => {
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["Cash on Delivery (COD)"] }), true);
  });

  it("flags custom manual method names", () => {
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["COD"] }), true);
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["Pay on delivery"] }), true);
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["cash on delivery"] }), true);
  });

  it("does not flag prepaid gateways", () => {
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["shopify_payments"] }), false);
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["Razorpay Secure (UPI, Cards, Wallets, NetBanking)"] }), false);
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["bogus"] }), false);
  });

  it("does not match 'cod' inside another word", () => {
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["Codapay"] }), false);
  });

  it("handles missing or empty gateway lists", () => {
    assert.equal(isCodOrder({ ...base }), false);
    assert.equal(isCodOrder({ ...base, payment_gateway_names: [] }), false);
    assert.equal(isCodOrder({ ...base, payment_gateway_names: null }), false);
  });

  it("flags split payments that include COD", () => {
    assert.equal(isCodOrder({ ...base, payment_gateway_names: ["gift_card", "Cash on Delivery (COD)"] }), true);
  });
});

describe("summarizeOrder", () => {
  it("returns a log-safe summary", () => {
    const s = summarizeOrder({
      ...base,
      admin_graphql_api_id: "gid://shopify/Order/820982911946154500",
      payment_gateway_names: ["Cash on Delivery (COD)"],
      test: true,
    });
    assert.deepEqual(s, {
      orderId: "gid://shopify/Order/820982911946154500",
      orderName: "#1001",
      gateways: ["Cash on Delivery (COD)"],
      isCod: true,
      total: "499.00",
      currency: "INR",
      test: true,
    });
  });
});

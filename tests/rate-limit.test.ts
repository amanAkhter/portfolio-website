import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";

describe("rateLimit", () => {
  it("allows requests within window and blocks excess attempts", () => {
    const key = `test-bucket-${Date.now()}`;
    const opts = { limit: 3, windowMs: 60_000 };

    const r1 = checkRateLimit(key, opts);
    const r2 = checkRateLimit(key, opts);
    const r3 = checkRateLimit(key, opts);
    const r4 = checkRateLimit(key, opts);

    assert.equal(r1.allowed, true);
    assert.equal(r1.remaining, 2);
    assert.equal(r2.allowed, true);
    assert.equal(r3.allowed, true);
    assert.equal(r3.remaining, 0);

    assert.equal(r4.allowed, false);
    assert.equal(r4.remaining, 0);
    assert.ok(r4.retryAfterSeconds >= 1);
  });

  it("extracts IP in cf-connecting-ip -> x-real-ip -> x-forwarded-for order", () => {
    const r1 = new Request("https://example.com", {
      headers: {
        "cf-connecting-ip": "203.0.113.10",
        "x-forwarded-for": "198.51.100.2, 10.0.0.1",
      },
    });
    assert.equal(getClientIp(r1), "203.0.113.10");

    const r2 = new Request("https://example.com", {
      headers: { "x-forwarded-for": "198.51.100.2, 10.0.0.1" },
    });
    assert.equal(getClientIp(r2), "198.51.100.2");

    const r3 = new Request("https://example.com");
    assert.equal(getClientIp(r3), "unknown");
  });
});

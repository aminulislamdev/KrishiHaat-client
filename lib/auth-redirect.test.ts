import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { postAuthCallback, postAuthDestination } from "./auth-redirect.ts";

describe("postAuthDestination", () => {
  test("keeps a valid callback URL", () => {
    assert.equal(postAuthDestination("/batches/abc?x=1", "user"), "/batches/abc?x=1");
    assert.equal(postAuthDestination("/payment/success?session_id=cs_1", "user"), "/payment/success?session_id=cs_1");
  });

  test("falls back to the role dashboard instead of looping through auth pages", () => {
    assert.equal(postAuthDestination("", "operator"), "/dashboard/operator");
    assert.equal(postAuthDestination("/login", "admin"), "/dashboard/admin");
    assert.equal(postAuthDestination("/login?redirect=/dashboard", "user"), "/dashboard/user");
    assert.equal(postAuthDestination("/register?redirect=/x", "user"), "/dashboard/user");
  });

  test("rejects external URLs and unknown roles", () => {
    assert.equal(postAuthDestination("https://evil.com", "user"), "/dashboard/user");
    assert.equal(postAuthDestination("//evil.com", "operator"), "/dashboard/operator");
    assert.equal(postAuthDestination(null, undefined), "/dashboard/user");
  });
});

describe("postAuthCallback", () => {
  test("keeps a valid callback URL", () => {
    assert.equal(
      postAuthCallback("/payment/success?session_id=cs_1"),
      "/payment/success?session_id=cs_1"
    );
  });

  test("never returns an auth page or an external URL", () => {
    assert.equal(postAuthCallback("/login"), "/dashboard");
    assert.equal(postAuthCallback("/register"), "/dashboard");
    assert.equal(postAuthCallback("//evil.com"), "/dashboard");
    assert.equal(postAuthCallback(null), "/dashboard");
  });
});

import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { safeInternalPath } from "./redirect.ts";

describe("safeInternalPath", () => {
  test("keeps internal paths", () => {
    assert.equal(safeInternalPath("/batches/abc"), "/batches/abc");
    assert.equal(
      safeInternalPath("/payment/success?session_id=cs_1"),
      "/payment/success?session_id=cs_1"
    );
    assert.equal(safeInternalPath("/dashboard/user#x"), "/dashboard/user#x");
  });

  test("rejects anything that can leave the site", () => {
    for (const value of [
      "https://evil.com",
      "//evil.com",
      "/\\evil.com",
      "javascript:alert(1)",
      "batches",
      "",
      null,
      undefined,
    ]) {
      assert.equal(safeInternalPath(value), null, `expected ${String(value)} to be rejected`);
    }
  });

  test("rejects dot segments that normalize to a protocol-relative path", () => {
    assert.equal(safeInternalPath("/..//evil.com"), null);
  });
});

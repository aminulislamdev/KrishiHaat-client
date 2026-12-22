import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { isOrderableBatch, pickHomeBatches } from "./batch-eligibility.ts";

const now = Date.UTC(2026, 11, 22, 12);
const DAY = 24 * 60 * 60 * 1000;
const at = (days: number) => new Date(now + days * DAY).toISOString();

describe("isOrderableBatch", () => {
  test("rejects sold-out and past-harvest batches", () => {
    assert.equal(isOrderableBatch({ _id: "a", availableKg: 0, harvestDate: at(1) }, now), false);
    assert.equal(isOrderableBatch({ _id: "b", availableKg: 5, harvestDate: at(-1) }, now), false);
  });

  test("keeps future, missing and broken dates", () => {
    assert.equal(isOrderableBatch({ _id: "c", availableKg: 5, harvestDate: at(1) }, now), true);
    assert.equal(isOrderableBatch({ _id: "d", availableKg: 5 }, now), true);
    assert.equal(isOrderableBatch({ _id: "e", availableKg: 5, harvestDate: "broken" }, now), true);
  });
});

describe("pickHomeBatches", () => {
  test("keeps the API order and takes at most six eligible batches", () => {
    const batches = Array.from({ length: 8 }, (_, index) => ({
      _id: String(index),
      availableKg: 1,
      harvestDate: at(index + 1),
    }));

    assert.deepEqual(
      pickHomeBatches(batches, 6, now).map((batch) => batch._id),
      ["0", "1", "2", "3", "4", "5"]
    );
  });

  test("skips ineligible batches instead of filling the gap", () => {
    const batches = [
      { _id: "zero", availableKg: 0, harvestDate: at(1) },
      { _id: "past", availableKg: 4, harvestDate: at(-2) },
      { _id: "ok", availableKg: 4, harvestDate: at(2) },
    ];

    assert.deepEqual(
      pickHomeBatches(batches, 6, now).map((batch) => batch._id),
      ["ok"]
    );
  });
});

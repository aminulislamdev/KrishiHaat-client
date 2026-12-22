import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  displayBatchStatus,
  isHarvestExpired,
  isOrderableBatch,
  pickHomeBatches,
} from "./batch-eligibility.ts";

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

describe("isHarvestExpired (Asia/Dhaka)", () => {
  const harvest = "2027-01-01T00:00:00.000Z"; // 06:00 Dhaka on Jan 1

  test("before and during the harvest day it is not expired", () => {
    assert.equal(isHarvestExpired(harvest, new Date("2026-12-31T23:00:00.000Z").getTime()), false);
    assert.equal(isHarvestExpired(harvest, new Date("2027-01-01T17:59:59.999Z").getTime()), false);
  });

  test("from the next Dhaka day it is expired", () => {
    assert.equal(isHarvestExpired(harvest, new Date("2027-01-01T18:00:00.000Z").getTime()), true);
  });

  test("missing and broken dates stay usable", () => {
    assert.equal(isHarvestExpired(undefined, now), false);
    assert.equal(isHarvestExpired("broken", now), false);
  });
});

describe("displayBatchStatus", () => {
  test("an open batch past its harvest day reads as expired", () => {
    assert.equal(
      displayBatchStatus({ _id: "a", status: "open", harvestDate: at(-1) }, now),
      "expired"
    );
    assert.equal(
      displayBatchStatus({ _id: "b", status: "open", harvestDate: at(1) }, now),
      "open"
    );
  });

  test("other statuses are never masked", () => {
    assert.equal(
      displayBatchStatus({ _id: "c", status: "dispatched", harvestDate: at(-1) }, now),
      "dispatched"
    );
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

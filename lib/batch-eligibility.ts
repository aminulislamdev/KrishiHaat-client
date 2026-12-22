import type { Batch } from "@/lib/api/batches";

// Harvest dates are calendar days in Bangladesh (Asia/Dhaka, UTC+6, no DST):
// the harvest day itself is orderable, the next Dhaka day is not.
const DHAKA_TIME_ZONE = "Asia/Dhaka";

const dhakaDateFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: DHAKA_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// "YYYY-MM-DD" of the instant in Dhaka. Lexicographic order = date order.
export const dhakaDateKey = (date: Date): string => {
  const parts = dhakaDateFormatter.formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

  return `${value("year")}-${value("month")}-${value("day")}`;
};

// True only after the harvest day has ended in Dhaka.
// Missing or unreadable legacy dates stay usable, as before.
export const isHarvestExpired = (harvestDate?: string, now = Date.now()): boolean => {
  if (!harvestDate) return false;

  const harvest = new Date(harvestDate);
  if (Number.isNaN(harvest.getTime())) return false;

  return dhakaDateKey(new Date(now)) > dhakaDateKey(harvest);
};

// A batch can be pre-ordered when it still has kg and its harvest day is not
// over (BR-02). Missing/broken dates are kept: the API already listed them.
export const isOrderableBatch = (batch: Batch, now = Date.now()): boolean => {
  if ((batch.availableKg ?? 0) <= 0) return false;

  return !isHarvestExpired(batch.harvestDate, now);
};

// What the UI shows: an open batch past its harvest day reads as expired.
// The stored status stays "open" so the operator can still dispatch/cancel.
export const displayBatchStatus = (batch: Batch, now = Date.now()): string => {
  const status = batch.status ?? "open";

  return status === "open" && isHarvestExpired(batch.harvestDate, now) ? "expired" : status;
};

// The newest eligible batches for the home page ("latest six").
// The input is expected in the API's newest-first order; `now` is injected so
// the rule stays deterministic and testable.
export const pickHomeBatches = (batches: Batch[], limit = 6, now = Date.now()): Batch[] =>
  batches.filter((batch) => isOrderableBatch(batch, now)).slice(0, limit);

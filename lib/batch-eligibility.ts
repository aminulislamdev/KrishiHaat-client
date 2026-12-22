import type { Batch } from "@/lib/api/batches";

// A batch can be pre-ordered when it still has kg and its harvest has not
// passed (BR-02). Missing/broken dates are kept: the API already listed them.
export const isOrderableBatch = (batch: Batch, now = Date.now()): boolean => {
  if ((batch.availableKg ?? 0) <= 0) return false;
  if (!batch.harvestDate) return true;

  const harvest = new Date(batch.harvestDate).getTime();
  return Number.isNaN(harvest) || harvest >= now;
};

// The newest eligible batches for the home page ("latest six").
// The input is expected in the API's newest-first order; `now` is injected so
// the rule stays deterministic and testable.
export const pickHomeBatches = (batches: Batch[], limit = 6, now = Date.now()): Batch[] =>
  batches.filter((batch) => isOrderableBatch(batch, now)).slice(0, limit);

"use client";

import { useEffect, useState } from "react";
import { getMyOrderById, type Order } from "@/lib/api/orders";
import { ensureApiToken } from "@/lib/auth-client";

// Load one of the buyer's own orders for the payment result pages.
// The API scopes by the token, so another buyer's id simply answers 404.
export function useMyOrder(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(orderId));
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!orderId) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // OAuth users may not have the JWT yet - mint it from the session.
        const token = await ensureApiToken();
        if (!token) throw new Error("Please log in again to check this order.");

        const data = await getMyOrderById(token, orderId);
        if (!cancelled) setOrder(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load this order");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [orderId, reloadKey]);

  return {
    order,
    isLoading,
    error,
    retry: () => setReloadKey((key) => key + 1),
  };
}

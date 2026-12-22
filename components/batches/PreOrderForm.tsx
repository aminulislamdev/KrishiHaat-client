"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Skeleton } from "@/components/ui/skeleton";
import { clearToken, ensureApiToken } from "@/lib/auth-client";
import type { Batch } from "@/lib/api/batches";
import { isHarvestExpired } from "@/lib/batch-eligibility";
import { createOrder } from "@/lib/api/orders";
import { getMe, type UserProfile } from "@/lib/api/users";
import { DISTRICTS } from "@/lib/constants";

// The order form for one batch.
// It first shows why ordering is (not) possible, then the form itself.
export function PreOrderForm({ batch }: { batch: Batch }) {
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [quantity, setQuantity] = useState(String(batch.minOrderKg ?? 1));
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");

  // localStorage only exists in the browser, so we read it after mount.
  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      // Start state updates after the effect's synchronous execution completes.
      await Promise.resolve();
      if (cancelled) return;

      // Google OAuth cannot store the JWT itself, so this also mints one
      // from the BetterAuth session when localStorage is empty.
      const storedToken = await ensureApiToken();
      setToken(storedToken);
      if (!storedToken) {
        setIsProfileLoading(false);
        return;
      }

      try {
        const data = await getMe(storedToken);
        if (cancelled) return;
        setProfile(data);
        // Pre-fill from the profile, the buyer can still edit it.
        setPhone(data.phone ?? "");
        setDistrict(data.district ?? "");
        setAddress(data.address ?? "");
      } catch {
        if (cancelled) return;
        // Expired token: forget it and show the login prompt.
        clearToken();
        setToken(null);
      } finally {
        if (!cancelled) setIsProfileLoading(false);
      }
    };

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const availableKg = batch.availableKg ?? 0;
  const pricePerKg = batch.pricePerKg ?? 0;
  const deliveryCharge = batch.deliveryCharge ?? 0;
  const minOrderKg = batch.minOrderKg ?? 1;

  // The harvest day itself is still orderable; the next Dhaka day is not.
  const harvestPassed = isHarvestExpired(batch.harvestDate);

  const isSoldOut = availableKg === 0;
  const isClosed = batch.status !== "open" || harvestPassed;

  // Valid quantity: whole number inside the allowed range.
  const quantityNumber = Number(quantity);
  const isQuantityValid =
    Number.isInteger(quantityNumber) &&
    quantityNumber >= minOrderKg &&
    quantityNumber <= availableKg;

  // Live price summary (the server recalculates it anyway).
  const total = quantityNumber * pricePerKg + deliveryCharge;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;

    if (!isQuantityValid) {
      toast.error(`Enter a whole number between ${minOrderKg} and ${availableKg} kg`);
      return;
    }
    if (!phone.trim() || !district || !address.trim()) {
      toast.error("Phone, delivery district and address are required");
      return;
    }

    setIsSubmitting(true);
    try {
      const checkout = await createOrder(token, {
        batchId: batch._id,
        quantityKg: quantityNumber,
        buyerPhone: phone.trim(),
        deliveryDistrict: district,
        deliveryAddress: address.trim(),
      });

      toast.success("Order created, redirecting to payment");

      // Stripe Checkout is an external page, so send the browser there.
      if (checkout.checkoutUrl) {
        window.location.href = checkout.checkoutUrl;
      } else {
        toast.error("The payment page is not available. Try again later.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place the order");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1) Profile still loading.
  if (isProfileLoading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  // 2) Not logged in.
  if (!token) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl">Pre-order this harvest</h2>
        <p className="mt-2 text-sm text-muted-foreground">Log in as a buyer to place an order.</p>
        {/* Keep the batch URL so login returns the buyer here. */}
        <Link
          href={`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`}
          className={`mt-4 inline-flex`}
        >
          <Button>Login to order</Button>
        </Link>
      </div>
    );
  }

  // 3) Logged in, but not a buyer (operators and admins cannot order).
  if (profile && profile.role !== "user") {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl">Pre-order this harvest</h2>
        <p className="mt-2 text-sm text-muted-foreground">Only buyers can place orders.</p>
      </div>
    );
  }

  // 4) The batch itself is not orderable right now.
  if (isSoldOut || isClosed) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl">Pre-order this harvest</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {isSoldOut
            ? "This batch is sold out."
            : harvestPassed
              ? "Orders are closed: the harvest date has passed."
              : "This batch is not open for orders."}
        </p>
      </div>
    );
  }

  // 5) Everything is fine - show the form.
  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
    >
      <h2 className="font-heading text-xl">Pre-order this harvest</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="buyer-name" className="text-sm font-medium">
            Name
          </label>
          <Input id="buyer-name" value={profile?.name ?? ""} disabled />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="buyer-email" className="text-sm font-medium">
            Email
          </label>
          <Input id="buyer-email" value={profile?.email ?? ""} disabled />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="phone" className="text-sm font-medium">
          Phone
        </label>
        <Input
          id="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="01XXXXXXXXX"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="delivery-district" className="text-sm font-medium">
          Delivery district
        </label>
        <Select
          id="delivery-district"
          value={district}
          onChange={(event) => setDistrict(event.target.value)}
        >
          <option value="">Choose a district</option>
          {DISTRICTS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="address" className="text-sm font-medium">
          Delivery address
        </label>
        <Input
          id="address"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="House, road, area"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="quantity" className="text-sm font-medium">
          Quantity (kg)
        </label>
        <Input
          id="quantity"
          type="number"
          min={minOrderKg}
          max={availableKg}
          step={1}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Minimum {minOrderKg} kg, {availableKg} kg available.
        </p>
      </div>

      {/* Live price summary */}
      <div className="flex flex-col gap-1 rounded-lg bg-secondary/40 p-4 text-sm">
        <div className="flex justify-between">
          <span>
            {quantityNumber || 0} kg × BDT {pricePerKg}
          </span>
          <span>BDT {((quantityNumber || 0) * pricePerKg).toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery charge</span>
          <span>BDT {deliveryCharge.toLocaleString()}</span>
        </div>
        <div className="flex justify-between border-t border-border pt-1 font-medium">
          <span>Total</span>
          <span>BDT {(isQuantityValid ? total : 0).toLocaleString()}</span>
        </div>
      </div>

      <Button type="submit" disabled={isSubmitting || !isQuantityValid}>
        {isSubmitting ? "Creating order..." : "Pre-order Now"}
      </Button>

      <p className="text-xs text-muted-foreground">You will pay securely on Stripe Checkout.</p>
    </form>
  );
}

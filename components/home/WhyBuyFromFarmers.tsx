import { BadgeCheck, HandCoins, Leaf, Tractor } from "lucide-react";

// Trust points. This is marketing copy only - no batch or crop data here.
const POINTS = [
  {
    icon: Tractor,
    title: "Direct from the farm",
    text: "No middlemen. Every batch names the farmer group and the district it grows in.",
  },
  {
    icon: HandCoins,
    title: "Farmers are paid before harvest",
    text: "Your pre-order gives growers working capital when they need it most.",
  },
  {
    icon: BadgeCheck,
    title: "Verified operators",
    text: "An admin checks each farmer group before it can list a harvest.",
  },
  {
    icon: Leaf,
    title: "Fresh by design",
    text: "Produce is packed after picking, not months before.",
  },
];

export function WhyBuyFromFarmers() {
  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-heading text-3xl sm:text-4xl">Why Buy From Farmers?</h2>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {POINTS.map((point) => (
            <div key={point.title} className="flex flex-col gap-2">
              <point.icon className="size-6 text-primary" />
              <h3 className="font-heading text-lg">{point.title}</h3>
              <p className="text-sm text-muted-foreground">{point.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

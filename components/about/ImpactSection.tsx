import { HandCoins, Leaf, Route } from "lucide-react";

// Why the platform exists. Marketing copy only, no data.
const IMPACTS = [
  {
    icon: Route,
    title: "Fewer middlemen",
    text: "A pre-order connects the farmer group and the buyer directly, replacing a chain of wholesale steps.",
  },
  {
    icon: HandCoins,
    title: "A fairer price",
    text: "Farmers keep more of what the buyer pays, and they receive it before harvest.",
  },
  {
    icon: Leaf,
    title: "Traceability",
    text: "Every batch shows the farm, the operator and the district, so produce has a known origin.",
  },
];

export function ImpactSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="font-heading text-3xl sm:text-4xl">Why it matters</h2>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        The same harvest can leave the farm once and reach many kitchens. Right now it passes too
        many hands on the way.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {IMPACTS.map((impact) => (
          <article
            key={impact.title}
            className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-6"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-primary/15 text-primary">
              <impact.icon className="size-5" />
            </span>
            <h3 className="font-heading text-xl">{impact.title}</h3>
            <p className="text-sm text-muted-foreground">{impact.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

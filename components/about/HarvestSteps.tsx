import { CreditCard, Scale, Sprout, Truck } from "lucide-react";

// The four steps of a KrishiHaat pre-order.
const STEPS = [
  {
    icon: Sprout,
    title: "Choose a Harvest",
    text: "Open batches show the crop, the farm and the district. Pick one that is in season.",
  },
  {
    icon: Scale,
    title: "Pre-order in kg",
    text: "Order at least the minimum weight. Your total updates as you type.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    text: "Checkout runs through Stripe. Your order is confirmed after the payment is verified.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    text: "The farmer dispatches once the crop is picked. Every order follows the batch status.",
  },
];

// The about page version of the flow: a numbered sequence,
// which is why numbering is meaningful here.
export function HarvestSteps() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h2 className="font-heading text-3xl sm:text-4xl">How KrishiHaat works</h2>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        From an open batch to your doorstep, in four steps.
      </p>

      <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-5"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/15 text-primary">
              <step.icon className="size-5" />
            </span>
            <p className="font-heading text-lg">
              {index + 1}. {step.title}
            </p>
            <p className="text-sm text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

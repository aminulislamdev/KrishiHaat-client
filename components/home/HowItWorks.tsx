import { CreditCard, Scale, Sprout, Truck } from "lucide-react";

// The four steps of the pre-order journey.
// Numbering is fine here because the steps really are a sequence.
const STEPS = [
  {
    icon: Sprout,
    title: "Choose a Harvest",
    text: "Browse open batches and pick the crop and farm you like.",
  },
  {
    icon: Scale,
    title: "Pre-order in kg",
    text: "Order at least the minimum kg and see your total instantly.",
  },
  {
    icon: CreditCard,
    title: "Pay Securely",
    text: "Pay online through Stripe Checkout.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    text: "The farmer dispatches your order once the harvest is picked.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center font-heading text-3xl sm:text-4xl">How KrishiHaat Works</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted-foreground">
          Four simple steps from the field to your door.
        </p>

        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-3 rounded-xl border border-border bg-background p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary">
                  <step.icon className="size-5" />
                </span>
                <span className="font-heading text-2xl text-muted-foreground/60">{index + 1}</span>
              </div>
              <h3 className="font-heading text-lg">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

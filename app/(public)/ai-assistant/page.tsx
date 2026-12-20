import type { Metadata } from "next";
import { AiChat } from "@/components/ai/AiChat";

export const metadata: Metadata = {
  title: "AI Harvest Assistant - KrishiHaat",
  description:
    "Chat with the KrishiHaat harvest assistant about open batches, crops, prices and districts.",
};

// Public page: everyone can open it, but chatting needs a signed-in buyer
// (the chat component explains that and the API enforces it).
export default function AiAssistantPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-6 flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">AI Harvest Assistant</p>
        <h1 className="font-heading text-3xl sm:text-4xl">Ask about this season&apos;s harvest.</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          A chat helper that knows the open batches and crops listed on KrishiHaat - so its answers
          are about real harvests, prices and districts.
        </p>
      </header>

      <AiChat />
    </section>
  );
}

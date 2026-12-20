"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/shared/Button";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { askHarvestAssistant } from "@/lib/api/ai";
import { ApiError } from "@/lib/apiFetch";
import { authClient, clearToken, getToken, storeApiToken } from "@/lib/auth-client";
import { ChatMessage, type ChatMessageData } from "./ChatMessage";

// Starter questions shown before the first message.
const SUGGESTIONS = [
  "What harvests can I pre-order right now?",
  "Which districts have mangoes?",
  "How does pre-ordering work?",
];

// Turn an unknown error into something a person can act on.
const friendlyError = (error: unknown): string => {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) return "Could not reach the server. Check your connection and try again.";
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
};

export function AiChat() {
  const { data: session, isPending } = authClient.useSession();
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view as the conversation grows.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  const user = session?.user;

  // Ask the API, making sure we have a JWT first.
  // A 401 can simply mean the JWT expired while the BetterAuth cookie is
  // still valid, so we fetch one fresh token and retry once before failing.
  const requestReply = async (message: string): Promise<string> => {
    const ensureToken = async (): Promise<string | null> => {
      const existing = getToken();
      if (existing) return existing;
      return (await storeApiToken()) ? getToken() : null;
    };

    const token = await ensureToken();
    if (!token) throw new Error("Please log in again to chat with the assistant.");

    try {
      return await askHarvestAssistant(token, message);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearToken(); // the old JWT is useless
        const fresh = await ensureToken();
        if (fresh) return askHarvestAssistant(fresh, message);
      }
      throw error;
    }
  };

  const send = async (text: string = input) => {
    const message = text.trim();
    if (!message || isSending) return;

    // Show the buyer's message immediately, then wait for the reply.
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text: message }]);
    setInput("");
    setIsSending(true);

    try {
      const reply = await requestReply(message);
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "assistant", text: reply }]);
    } catch (error) {
      const reason = friendlyError(error);
      toast.error(reason);
      // Keep the failure inside the conversation too, so it is not lost.
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", text: reason, isError: true },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter sends; Shift+Enter keeps a new line.
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
  };

  // The session is still loading: skeleton, never the login card.
  if (isPending) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-24 w-3/4" />
        <Skeleton className="h-24 w-3/4 self-end" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  // Not signed in: chatting needs an account, so offer login/register.
  if (!user) {
    return (
      <EmptyState
        title="Log in to chat with the assistant"
        description="The AI Harvest Assistant answers questions about real harvests, prices and districts. Sign in as a buyer to start."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/login?redirect=/ai-assistant" className={buttonVariants()}>
              Log in
            </Link>
            <Link href="/register" className={buttonVariants({ variant: "outline" })}>
              Create an account
            </Link>
          </div>
        }
      />
    );
  }

  // Only buyer accounts may chat - the API enforces verifyUser as well.
  if (user.role !== "user") {
    return (
      <EmptyState
        title="Buyer accounts only"
        description={`You are signed in as ${user.name ?? "a user"} (${user.role ?? "user"}). The harvest assistant is available to customer accounts.`}
        action={
          <Link href="/dashboard/profile" className={buttonVariants({ variant: "outline" })}>
            View profile
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card">
      {/* Chat header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Sparkles className="size-4" />
        </span>
        <div>
          <p className="text-sm font-medium">Harvest Assistant</p>
          <p className="text-xs text-muted-foreground">
            Answers use the real batches and crops on KrishiHaat
          </p>
        </div>
      </div>

      {/* Conversation */}
      <div
        className="flex max-h-[55vh] min-h-64 flex-1 flex-col gap-3 overflow-y-auto p-4"
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-foreground">
              <Sparkles className="size-6" />
            </span>
            <div>
              <p className="font-heading text-lg">Ask me about this season&apos;s harvest</p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                I know the open batches and crops on KrishiHaat. Try one of these:
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setInput(suggestion)}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => <ChatMessage key={message.id} message={message} />)
        )}

        {/* Thinking indicator while Gemini answers */}
        {isSending && (
          <div className="flex items-center gap-2 self-start rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" />
            Thinking...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-border p-3">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            maxLength={1000}
            placeholder="Ask about harvests, prices or districts..."
            aria-label="Message the harvest assistant"
            className="max-h-40 min-h-10 w-full resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <Button
            type="button"
            onClick={() => void send()}
            disabled={!input.trim() || isSending}
            className="shrink-0 gap-2"
          >
            {isSending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            Send
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Enter to send · Shift+Enter for a new line
        </p>
      </div>
    </div>
  );
}

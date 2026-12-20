import { Sparkles, User } from "lucide-react";
import { cn } from "@/lib/utils";

// One item in the conversation. The page keeps these in state only,
// so the chat disappears when the page is closed (as documented).
export type ChatMessageData = {
  id: string;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
};

// A single chat bubble: the buyer sits on the right, the assistant on the left.
export function ChatMessage({ message }: { message: ChatMessageData }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn(
        "flex max-w-[85%] items-start gap-2",
        isUser ? "flex-row-reverse self-end" : "self-start"
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-secondary text-foreground" : "bg-primary text-primary-foreground"
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="size-3.5" /> : <Sparkles className="size-3.5" />}
      </span>

      <div
        className={cn(
          "rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted text-foreground",
          // Failed replies are shown in place, styled like an error.
          message.isError && "border border-destructive/30 bg-destructive/10 text-destructive"
        )}
      >
        {message.text}
      </div>
    </div>
  );
}

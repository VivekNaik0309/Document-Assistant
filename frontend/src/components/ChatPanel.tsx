"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Copy, SendHorizonal } from "lucide-react";
import { KeyboardEvent, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { askDocument } from "@/services/api";
import { useAssistantStore } from "@/store/useAssistantStore";
import { Message } from "@/types";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { SkeletonMessage } from "@/components/SkeletonMessage";

function makeId() {
  return Math.random().toString(36).slice(2, 11);
}

function buildStructuredAnswer(result: {
  answer: string;
  summary: string;
  keyPoints: string[];
  confidence: number;
  sources: string[];
}) {
  const lines: string[] = [];
  lines.push("Answer");
  lines.push(result.answer || "No answer generated.");
  lines.push("");
  lines.push("Summary");
  lines.push(result.summary || "No summary available.");

  if (result.keyPoints?.length) {
    lines.push("");
    lines.push("Key Points");
    for (const point of result.keyPoints) {
      lines.push(`- ${point}`);
    }
  }

  if (result.sources?.length) {
    lines.push("");
    lines.push("Sources");
    for (const source of result.sources.slice(0, 4)) {
      lines.push(`- ${source}`);
    }
  }

  lines.push("");
  lines.push(`Confidence: ${(Math.max(0, Math.min(1, result.confidence || 0)) * 100).toFixed(1)}%`);

  return lines.join("\n");
}

async function streamText(text: string, onChunk: (partial: string, done: boolean) => void) {
  let acc = "";
  for (let i = 0; i < text.length; i += 2) {
    acc += text.slice(i, i + 2);
    onChunk(acc, false);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  onChunk(acc, true);
}

export function ChatPanel() {
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messages = useAssistantStore((state) => state.messages);
  const selectedDocIds = useAssistantStore((state) => state.selectedDocIds);
  const addMessage = useAssistantStore((state) => state.addMessage);
  const updateMessage = useAssistantStore((state) => state.updateMessage);

  const scrollRef = useRef<HTMLDivElement>(null);
  useAutoScroll(scrollRef, messages);

  const hasMessages = useMemo(() => messages.length > 0, [messages.length]);

  const submit = async () => {
    const question = input.trim();
    if (!question) {
      return;
    }
    if (selectedDocIds.length === 0) {
      toast.error("Please select at least one document.");
      return;
    }

    setInput("");
    setIsLoading(true);

    const userMessage: Message = {
      id: makeId(),
      role: "user",
      content: question,
      createdAt: new Date().toISOString()
    };

    const assistantMessage: Message = {
      id: makeId(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      isStreaming: true
    };

    addMessage(userMessage);
    addMessage(assistantMessage);

    try {
      const result = await askDocument(question, selectedDocIds);
      const structured = buildStructuredAnswer(result);
      await streamText(structured, (partial, done) => {
        updateMessage(assistantMessage.id, partial, !done);
      });
    } catch (error) {
      updateMessage(
        assistantMessage.id,
        error instanceof Error ? error.message : "Failed to generate response",
        false
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <section className="panel flex h-full flex-col p-4">
      <header className="mb-4">
        <h2 className="text-lg font-semibold">Document Copilot</h2>
        <p className="text-sm text-muted">Ask anything about your selected documents.</p>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-auto pr-1">
        {!hasMessages && (
          <div className="mt-12 text-center text-muted">
            <p className="text-sm">No messages yet. Upload a document and start asking questions.</p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((message) => (
            <motion.article
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`max-w-[90%] rounded-2xl border p-3 text-sm ${
                message.role === "user"
                  ? "ml-auto border-brand/30 bg-brand/10"
                  : "mr-auto border-border bg-panel"
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
              {message.role === "assistant" && message.content && (
                <button
                  className="mt-2 inline-flex items-center gap-1 text-xs text-muted hover:text-text"
                  onClick={() => {
                    navigator.clipboard.writeText(message.content);
                    toast.success("Copied response.");
                  }}
                >
                  <Copy size={13} /> Copy
                </button>
              )}
            </motion.article>
          ))}
        </AnimatePresence>

        {isLoading && <SkeletonMessage />}
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-panel p-3">
        <textarea
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={onKeyDown}
          rows={3}
          placeholder="Type a question... (Enter to send, Shift+Enter for newline)"
          className="w-full resize-none bg-transparent text-sm outline-none"
        />
        <div className="mt-2 flex justify-end">
          <button
            onClick={submit}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-60"
            disabled={isLoading}
          >
            <SendHorizonal size={16} />
            Send
          </button>
        </div>
      </div>
    </section>
  );
}

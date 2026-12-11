"use client";

import { useState, useEffect, useRef } from "react";

type Citation = {
  source: number;
  chunk_id: string;
  document_id: string;
  filename: string;
  page_number: number | null;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  metadata?: {
    citations?: Citation[];
  } | null;
};

type ChatMessagesProps = {
  chatId: string;
  initialMessages: Message[];
};

export default function ChatMessages({
  chatId,
  initialMessages,
}: ChatMessagesProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isSending]);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  async function handleSendMessage() {
    const content = input.trim();

    if (!content || isSending) return;

    setIsSending(true);
    setInput("");
    setErrorMessage("");

    const temporaryMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, temporaryMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chatId,
          content,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not send the message.");
      }

      setMessages((prev) => [
        ...prev.map((message) =>
          message.id === temporaryMessage.id ? result.message : message,
        ),
        result.assistantMessage,
      ]);
      window.dispatchEvent(new Event("chat-updated"));
    } catch (error) {
      console.error("Error sending message:", error);

      setMessages((prev) =>
        prev.filter((message) => message.id !== temporaryMessage.id),
      );

      setInput(content);
      setErrorMessage("Your message couldn't be sent. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex flex-col h-full min-h-0 gap-4">
      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto"
      >
        <div className="flex flex-col gap-7 max-w-4xl mx-auto w-full py-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center py-16 gap-3">
              <div className="w-12 h-12 rounded-2xl bg-light-bg border border-light-grey flex items-center justify-center">
                <img
                  src="/icons/document-icon.svg"
                  alt=""
                  className="w-6 h-6 opacity-60"
                />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-medium">Start a conversation</h3>
                <p className="text-sm text-description max-w-sm">
                  Ask a question about your documents and PinpointDoc will help
                  you find the information you need.
                </p>
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex w-full ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.role === "user" ? (
                /* User message */
                <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-md bg-light-grey px-4 py-3">
                  <p className="text-sm leading-7 whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                </div>
              ) : (
                /* Assistant message */
                <div className="w-full max-w-[90%] sm:max-w-[85%] flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-light-bg border border-light-grey flex items-center justify-center">
                      <span className="text-sm font-semibold">P</span>
                    </div>

                    <span className="text-sm font-medium">PinpointDoc</span>
                  </div>

                  <div className="pl-10">
                    <p className="text-sm leading-7 whitespace-pre-wrap break-words">
                      {message.content}
                    </p>

                    {message.metadata?.citations &&
                      message.metadata.citations.length > 0 && (
                        <div className="mt-6">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="h-px flex-1 bg-light-grey" />
                            <span className="text-[11px] font-medium uppercase tracking-wider text-description">
                              Sources
                            </span>
                            <div className="h-px flex-1 bg-light-grey" />
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {message.metadata.citations.map((citation) => (
                              <a
                                key={`${citation.document_id}-${citation.chunk_id}`}
                                href={`/api/documents/${citation.document_id}/open${
                                  citation.page_number !== null
                                    ? `?page=${citation.page_number}`
                                    : ""
                                }`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-center gap-3 max-w-full rounded-xl border border-light-grey bg-light-bg/70 px-3 py-2.5 transition-colors hover:bg-light-bg hover:border-foreground/30 cursor-pointer"
                              >
                                {/* Document icon */}
                                <div className="flex shrink-0 items-center justify-center w-9 h-9 rounded-lg bg-background border border-light-grey">
                                  <img
                                    src="/icons/document-icon.svg"
                                    alt=""
                                    className="w-4 h-4 opacity-60"
                                  />
                                </div>

                                {/* Document details */}
                                <div className="min-w-0 flex-1">
                                  <p
                                    className="text-xs font-medium text-foreground truncate max-w-[220px]"
                                    title={citation.filename}
                                  >
                                    {citation.filename}
                                  </p>

                                  <p className="text-[11px] text-description mt-1">
                                    {citation.page_number !== null
                                      ? `Page ${citation.page_number}`
                                      : "Page information unavailable"}
                                  </p>
                                </div>

                                {/* Source label */}
                                <span className="shrink-0 text-[10px] font-medium text-description bg-background border border-light-grey rounded-md px-2 py-1">
                                  Source {citation.source}
                                </span>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Loading state */}
          {isSending && (
            <div className="flex justify-start w-full">
              <div className="w-full max-w-[90%] flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-light-bg border border-light-grey flex items-center justify-center">
                    <span className="text-sm font-semibold">P</span>
                  </div>

                  <span className="text-sm font-medium">PinpointDoc</span>
                </div>

                <div className="pl-10">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-description">
                      Finding the answer in your documents
                    </span>

                    <span className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-description animate-bounce" />
                      <span className="w-1 h-1 rounded-full bg-description animate-bounce [animation-delay:150ms]" />
                      <span className="w-1 h-1 rounded-full bg-description animate-bounce [animation-delay:300ms]" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <p className="text-sm text-red-500 text-right px-2" role="alert">
              {errorMessage}
            </p>
          )}
        </div>
      </div>

      {/* Message input */}
      <div className="w-full max-w-4xl mx-auto">
        <div className="border border-light-grey rounded-2xl bg-background p-3 transition-colors focus-within:border-foreground/30">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Ask a question about your documents..."
            className="w-full resize-none outline-none bg-transparent text-sm leading-6 placeholder:text-description min-h-[56px] max-h-40 overflow-y-auto"
            rows={2}
            disabled={isSending}
          />

          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-description">
              Press Enter to send · Shift + Enter for a new line
            </span>

            <button
              type="button"
              onClick={handleSendMessage}
              disabled={isSending || !input.trim()}
              aria-label="Send message"
              className="cursor-pointer bg-foreground text-background w-10 h-10 rounded-xl flex items-center justify-center transition-opacity hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <img src="/icons/send-icon.svg" alt="" className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

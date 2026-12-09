"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  isPending?: boolean;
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

  const supabase = createClient();

  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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
      isPending: true,
    };

    setMessages((prev) => [...prev, temporaryMessage]);

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        chat_id: chatId,
        role: "user",
        content,
      })
      .select("id, role, content, created_at")
      .single();
    // TEMPORARY TEST: Simulate a database failure.
    // const simulatedError = { message: "Simulated database failure" };

    // if (simulatedError) {
    //   console.error("Error sending message:", simulatedError);

    //   setMessages((prev) =>
    //     prev.filter((message) => message.id !== temporaryMessage.id),
    //   );

    //   setInput(content);
    //   setErrorMessage("Your message couldn't be sent. Please try again.");
    //   setIsSending(false);
    //   return;
    // }

    if (error) {
      console.error("Error sending message:", error);

      setMessages((prev) =>
        prev.filter((message) => message.id !== temporaryMessage.id),
      );

      setInput(content);
      setErrorMessage("Your message couldn't be sent. Please try again.");
      setIsSending(false);
      return;
    }

    setMessages((prev) =>
      prev.map((message) =>
        message.id === temporaryMessage.id ? data : message,
      ),
    );

    setIsSending(false);
  }

  return (
    <div className="flex flex-col gap-4 justify-between h-full">
      {/* Messages */}
      <div className="flex flex-col gap-4">
        {messages.length > 0 ? (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] rounded-xl px-4 py-3 ${
                  message.role === "user"
                    ? "bg-light-grey text-foreground"
                    : "bg-transparent text-foreground"
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>

                {message.isPending && (
                  <span className="text-xs opacity-60 mt-1 block">
                    Sending...
                  </span>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-400 text-sm text-center mt-8">
            No messages yet. Start a conversation!
          </p>
        )}
        {errorMessage && (
          <p className="text-sm text-red-500 px-1 ml-auto" role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Message input */}
      <div className="border border-gray-200 rounded-xl p-4">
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
          className="w-full resize-none outline-none bg-transparent"
          rows={2}
        />

        <div className="flex justify-end mt-3">
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={isSending || !input.trim()}
            className="cursor-pointer bg-foreground p-4 rounded-xl disabled:opacity-50"
          >
            <img src="/icons/send-icon.svg" alt="Send" />
          </button>
        </div>
      </div>
    </div>
  );
}

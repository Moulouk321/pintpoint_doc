"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
  initialGenerationStatus: "idle" | "generating";
};

function FormattedMessage({ content }: { content: string }) {
  return (
    <div
      className="
        text-sm leading-7 break-words
        [&_p]:my-2
        [&_p:first-child]:mt-0
        [&_p:last-child]:mb-0
        [&_h1]:text-xl [&_h1]:font-semibold [&_h1]:mt-5 [&_h1]:mb-2
        [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2
        [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1
        [&_strong]:font-semibold
        [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3
        [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3
        [&_li]:my-1
        [&_blockquote]:border-l-2 [&_blockquote]:border-light-grey [&_blockquote]:pl-4 [&_blockquote]:my-3
        [&_a]:underline [&_a]:underline-offset-2
        [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-neutral-900 [&_pre]:text-neutral-100 [&_pre]:p-4 [&_pre]:my-3
        [&_code]:rounded [&_code]:bg-light-bg [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em]
        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit
        [&_table]:w-full [&_table]:text-sm [&_table]:my-3
        [&_th]:font-semibold [&_th]:text-left [&_th]:border [&_th]:border-light-grey [&_th]:p-2
        [&_td]:border [&_td]:border-light-grey [&_td]:p-2
        [&_hr]:border-light-grey [&_hr]:my-4
      "
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}

export default function ChatMessages({
  chatId,
  initialMessages,
  initialGenerationStatus,
}: ChatMessagesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAttaching, setIsAttaching] = useState(false);
  const [attachmentMessage, setAttachmentMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [generationStatus, setGenerationStatus] = useState<
    "idle" | "generating"
  >(initialGenerationStatus);
  const isGenerating = isSending || generationStatus === "generating";
  const supabase = createClient();
  const router = useRouter();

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

  useEffect(() => {
    router.refresh();
  }, [chatId, router]);
  useEffect(() => {
    setGenerationStatus(initialGenerationStatus);
  }, [initialGenerationStatus]);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`chat-${chatId}`)
      // Listen for generation status changes
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chats",
          filter: `id=eq.${chatId}`,
        },
        (payload) => {
          const updatedChat = payload.new as {
            generation_status: "idle" | "generating";
          };

          setGenerationStatus(updatedChat.generation_status);
        },
      )
      // Listen for new assistant messages
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `chat_id=eq.${chatId}`,
        },
        (payload) => {
          const newMessage = payload.new as Message;

          // We only add assistant messages here.
          // User messages are already handled by handleSendMessage.
          if (newMessage.role !== "assistant") return;

          setMessages((prev) => {
            // Prevent duplicate messages if the API response
            // and Realtime event both deliver the same message.
            if (prev.some((message) => message.id === newMessage.id)) {
              return prev;
            }

            return [...prev, newMessage];
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chatId]);

  async function handleAttachFiles(files: File[]) {
    if (isAttaching || files.length === 0) return;

    setIsAttaching(true);
    setAttachmentMessage("");

    let attachedCount = 0;
    const failedFiles: string[] = [];

    try {
      const {
        data: { user },
        error: userError,
      } = await createClient().auth.getUser();

      if (userError || !user) {
        throw new Error("You must be logged in to attach documents.");
      }

      // Process files sequentially.
      for (const file of files) {
        let filePath: string | null = null;

        try {
          const MAX_FILE_SIZE = 25 * 1024 * 1024;

          if (file.size > MAX_FILE_SIZE) {
            throw new Error("File must be 25 MB or smaller.");
          }

          const extension = file.name.split(".").pop()?.toLowerCase();
          const allowedExtensions = ["pdf", "txt", "docx"];

          if (!extension || !allowedExtensions.includes(extension)) {
            throw new Error("Only PDF, TXT, and DOCX files are supported.");
          }

          // 1. Upload the file to Supabase Storage.
          filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

          const { error: storageError } = await supabase.storage
            .from("Documents")
            .upload(filePath, file);

          if (storageError) throw storageError;

          // 2. Create the document record.
          const { data: document, error: documentError } = await supabase
            .from("documents")
            .insert({
              user_id: user.id,
              original_filename: file.name,
              storage_path: filePath,
              mime_type: file.type || "application/octet-stream",
              file_size_bytes: file.size,
            })
            .select("id")
            .single();

          if (documentError) {
            await supabase.storage.from("Documents").remove([filePath]);
            filePath = null;
            throw documentError;
          }

          // 3. Process the document using your existing API.
          const response = await fetch("/api/documents/process", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              documentId: document.id,
            }),
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || "Document processing failed.");
          }

          // 4. Attach the processed document to THIS chat.
          const { error: attachError } = await supabase
            .from("chat_documents")
            .insert({
              chat_id: chatId,
              document_id: document.id,
              user_id: user.id,
            });

          if (attachError) throw attachError;

          attachedCount++;
        } catch (error) {
          console.error(`Could not attach ${file.name}:`, error);
          failedFiles.push(file.name);
        }
      }

      if (attachedCount > 0) {
        router.refresh();
        window.dispatchEvent(new Event("chat-updated"));
      }

      if (failedFiles.length === 0) {
        setAttachmentMessage(
          `${attachedCount} document${attachedCount === 1 ? "" : "s"} attached successfully.`,
        );
      } else {
        setAttachmentMessage(
          `${attachedCount} attached successfully. Failed: ${failedFiles.join(", ")}`,
        );
      }
    } catch (error) {
      console.error("Attachment error:", error);
      setAttachmentMessage("Could not attach documents. Please try again.");
    } finally {
      setIsAttaching(false);
    }
  }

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

      setMessages((prev) => {
        const updatedMessages = prev.map((message) =>
          message.id === temporaryMessage.id ? result.message : message,
        );

        // Realtime may have already added this assistant message.
        if (
          updatedMessages.some(
            (message) => message.id === result.assistantMessage.id,
          )
        ) {
          return updatedMessages;
        }

        return [...updatedMessages, result.assistantMessage];
      });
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
    <div className="flex flex-col h-full min-h-0 gap-4 justify-between">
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
                  src="/icons/doc-icon.svg"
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
                  <FormattedMessage content={message.content} />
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
                    <FormattedMessage content={message.content} />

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
                                    src="/icons/doc-icon.svg"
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
          {isGenerating && (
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
      <div className="w-full max-w-4xl mx-auto shrink-0">
        <div className="border border-light-grey rounded-2xl bg-background p-3 transition-colors focus-within:border-foreground/30">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.docx"
            multiple
            hidden
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);

              if (files.length) {
                handleAttachFiles(files);
              }

              e.target.value = "";
            }}
          />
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
            disabled={isGenerating || isAttaching}
          />

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isGenerating || isAttaching}
                aria-label="Attach documents"
                className="flex items-center justify-center w-9 h-9 rounded-lg text-description hover:bg-light-bg transition-colors disabled:opacity-40 cursor-pointer"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m21.4 11.1-8.5 8.5a5 5 0 0 1-7.1-7.1l9.2-9.2a3.3 3.3 0 0 1 4.7 4.7l-9.2 9.2a1.7 1.7 0 0 1-2.4-2.4l8.5-8.5" />
                </svg>
              </button>

              <span className="text-xs text-description">
                {isAttaching
                  ? "Attaching documents..."
                  : "Press Enter to send · Shift + Enter for a new line"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSendMessage}
              disabled={isGenerating || isAttaching}
              aria-label="Send message"
              className="cursor-pointer bg-foreground text-background w-10 h-10 rounded-xl flex items-center justify-center transition-opacity hover:opacity-80 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <img src="/icons/send-icon.svg" alt="" className="w-4 h-4" />
            </button>
          </div>
        </div>
        {attachmentMessage && (
          <p className="text-xs text-description mt-2" role="status">
            {attachmentMessage}
          </p>
        )}
      </div>
    </div>
  );
}

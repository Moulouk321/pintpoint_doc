import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ChatMessages from "@/components/ChatMessages";

type ChatPageProps = {
  params: Promise<{
    chatId: string;
  }>;
};

export default async function ChatPage({ params }: ChatPageProps) {
  const { chatId } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch the requested chat.
  const { data: chat, error: chatError } = await supabase
    .from("chats")
    .select("id, title, generation_status")
    .eq("id", chatId)
    .eq("user_id", user.id)
    .single();

  if (chatError || !chat) {
    notFound();
  }

  // Fetch the documents attached to this chat.
  const { data: chatDocuments, error: documentsError } = await supabase
    .from("chat_documents")
    .select(
      `
      documents (
        id,
        original_filename,
        mime_type,
        file_size_bytes,
        status
      )
    `,
    )
    .eq("chat_id", chatId);

  if (documentsError) {
    console.error("Error fetching chat documents:", documentsError);
    throw new Error("Could not load the chat documents.");
  }

  const documents = (chatDocuments ?? []).flatMap(
    (item) => item.documents ?? [],
  );

  // Fetch messages belonging to this chat.
  const { data: messages, error: messagesError } = await supabase
    .from("chat_messages")
    .select("id, role, content, created_at, metadata")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  if (messagesError) {
    console.error("Error fetching chat messages:", messagesError);
    throw new Error("Could not load chat messages.");
  }

  return (
    <div className="flex flex-col h-full min-h-0 gap-3 pb-8">
      {/* Chat header */}
      <div className="shrink-0 pt-2">
        <h1 className="text-lg font-semibold text-foreground truncate">
          {chat.title}
        </h1>
        {/* <p className="text-xs text-description mt-0.5">
          Ask questions about your uploaded documents.
        </p> */}
      </div>

      {/* Attached documents */}
      <section className="shrink-0 border-b border-light-grey pb-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-medium text-description uppercase tracking-wide">
            Attached documents
          </h2>

          <span className="text-xs text-description">
            {documents.length}{" "}
            {documents.length === 1 ? "document" : "documents"}
          </span>
        </div>

        {documents.length === 0 ? (
          <p className="text-sm text-description">
            No documents attached to this chat.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex items-center gap-2 max-w-full border border-light-grey bg-light-bg rounded-lg px-3 py-2"
              >
                <div className="shrink-0 w-7 h-7 rounded-md bg-background border border-light-grey flex items-center justify-center">
                  <span className="text-[10px] font-semibold">
                    {document.mime_type === "application/pdf"
                      ? "PDF"
                      : document.mime_type.includes("word")
                        ? "DOC"
                        : "TXT"}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">
                    {document.original_filename}
                  </p>
                  <p className="text-[10px] text-description">
                    {(document.file_size_bytes / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

                <span
                  className={`shrink-0 w-1.5 h-1.5 rounded-full ${
                    document.status === "ready"
                      ? "bg-green-500"
                      : document.status === "failed"
                        ? "bg-red-500"
                        : "bg-yellow-500"
                  }`}
                  title={document.status}
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Conversation */}
      <div className="flex-1 min-h-0">
        <ChatMessages
          chatId={chatId}
          initialMessages={messages ?? []}
          initialGenerationStatus={chat.generation_status}
        />
      </div>
    </div>
  );
}

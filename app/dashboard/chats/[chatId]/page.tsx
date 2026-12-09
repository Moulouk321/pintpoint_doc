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
    .select("id, title")
    .eq("id", chatId)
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
    .select("id, role, content, created_at")
    .eq("chat_id", chatId)
    .order("created_at", { ascending: true });

  if (messagesError) {
    console.error("Error fetching chat messages:", messagesError);
    throw new Error("Could not load chat messages.");
  }

  return (
    <div className="flex flex-col h-full gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground pt-4 pb-4 sticky top-0 z-10 bg-white">
          {chat.title}
        </h1>
        <p className="text-gray-500 mt-2">
          Ask questions about your uploaded documents.
        </p>
      </div>

      <section>
        <h2 className="font-semibold mb-4">Attached documents</h2>

        {documents.length === 0 ? (
          <p className="text-gray-500 text-sm">
            No documents attached to this chat.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex items-center justify-between border border-gray-200 rounded-lg p-4"
              >
                <div>
                  <p className="font-medium text-sm">
                    {document.original_filename}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {document.mime_type} ·{" "}
                    {(document.file_size_bytes / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

                <span className="text-xs text-green-600">
                  {document.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex-1 min-h-40">
        <ChatMessages chatId={chatId} initialMessages={messages ?? []} />
      </div>
    </div>
  );
}

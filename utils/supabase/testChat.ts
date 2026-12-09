import { createClient } from "@/utils/supabase/client";

export async function testChat() {
  const supabase = createClient();

  // Get the currently signed-in user
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("User not authenticated:", userError);
    return;
  }

  // Find one successfully processed document
  const { data: documents, error: documentError } = await supabase
    .from("documents")
    .select("id, original_filename")
    .eq("user_id", user.id)
    .eq("status", "ready")
    .limit(1);

  if (documentError || !documents?.length) {
    console.error("No ready document found:", documentError);
    return;
  }

  const document = documents[0];

  // Create a chat
  const { data: chat, error: chatError } = await supabase
    .from("chats")
    .insert({
      user_id: user.id,
      title: document.original_filename,
    })
    .select()
    .single();

  if (chatError || !chat) {
    console.error("Could not create chat:", chatError);
    return;
  }

  console.log("Chat created:", chat);

  // Attach the document to the chat
  const { data: chatDocument, error: attachError } = await supabase
    .from("chat_documents")
    .insert({
      chat_id: chat.id,
      document_id: document.id,
      user_id: user.id,
    })
    .select()
    .single();

  if (attachError) {
    console.error("Could not attach document:", attachError);
    return;
  }

  console.log("Document attached:", chatDocument);
}

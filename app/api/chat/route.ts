import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { generateEmbedding } from "@/utils/chat/generateEmbedding";
import { retrieveChunks } from "@/utils/chat/retrieveChunks";
import { retrieveHistory } from "@/utils/chat/retrieveHistory";
import { buildPrompt } from "@/utils/chat/buildPrompt";
import { generateAnswer } from "@/utils/chat/generateAnswer";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    // 1. Authenticate the user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      );
    }

    // 2. Read and validate the request
    const body = await request.json();
    const { chatId, content } = body;

    if (
      typeof chatId !== "string" ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return NextResponse.json(
        { error: "A chat ID and message are required." },
        { status: 400 },
      );
    }

    // 3. Verify that the chat belongs to this user
    const { data: chat, error: chatError } = await supabase
      .from("chats")
      .select("id")
      .eq("id", chatId)
      .eq("user_id", user.id)
      .single();

    if (chatError || !chat) {
      return NextResponse.json({ error: "Chat not found." }, { status: 404 });
    }

    // 4. Save the user's message
    const { data: message, error: messageError } = await supabase
      .from("chat_messages")
      .insert({
        chat_id: chatId,
        role: "user",
        content: content.trim(),
      })
      .select("id, role, content, created_at")
      .single();

    if (messageError) {
      console.error("Error saving user message:", messageError);

      return NextResponse.json(
        { error: "Your message couldn't be saved." },
        { status: 500 },
      );
    }

    const { error: chatUpdateError } = await supabase
      .from("chats")
      .update({
        updated_at: new Date().toISOString(),
      })
      .eq("id", chatId)
      .eq("user_id", user.id);

    if (chatUpdateError) {
      console.error("Error updating chat timestamp:", chatUpdateError);
    }

    const embedding = await generateEmbedding(content.trim());

    const retrievedChunks = await retrieveChunks(embedding, chatId, 5);

    const history = await retrieveHistory(chatId, message.id, 10);

    const messages = buildPrompt(retrievedChunks, history, content.trim());

    const answer = await generateAnswer(messages);

    // Extract source references used in the answer.
    const sourceMatches = answer.matchAll(/\[Source\s+(\d+)\]/gi);

    const citedSourceNumbers = [
      ...new Set(Array.from(sourceMatches, (match) => Number(match[1]))),
    ];

    // Map source numbers back to the retrieved chunks.
    const citations = citedSourceNumbers
      .map((source) => {
        const chunk = retrievedChunks[source - 1];

        // Ignore references that don't correspond to a retrieved chunk.
        if (!chunk) return null;

        return {
          source,
          chunk_id: chunk.chunk_id,
          document_id: chunk.document_id,
          filename: chunk.original_filename,
          page_number: chunk.page_number,
        };
      })
      .filter((citation) => citation !== null);

    const { data: assistantMessage, error: assistantMessageError } =
      await supabase
        .from("chat_messages")
        .insert({
          chat_id: chatId,
          role: "assistant",
          content: answer,
          metadata: {
            citations,
          },
        })
        .select("id, role, content, created_at, metadata")
        .single();

    if (assistantMessageError) {
      console.error("Error saving assistant message:", assistantMessageError);
      throw assistantMessageError;
    }

    // console.log("Current question:", content.trim());
    // console.log("Retrieved history:", history);
    // console.log("Retrieved chunks:", retrievedChunks);

    // console.log("Generated answer:", answer);

    return NextResponse.json({
      message,
      assistantMessage,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}

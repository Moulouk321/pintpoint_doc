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

    // 4. Mark the chat as generating
    const { error: generationStartError } = await supabase
      .from("chats")
      .update({
        generation_status: "generating",
        updated_at: new Date().toISOString(),
      })
      .eq("id", chatId)
      .eq("user_id", user.id);

    if (generationStartError) {
      console.error("Error updating generation status:", generationStartError);

      return NextResponse.json(
        { error: "Could not start generating your response." },
        { status: 500 },
      );
    }

    try {
      // 5. Save the user's message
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

      // 6. Generate the embedding and retrieve relevant context
      const embedding = await generateEmbedding(content.trim());

      const retrievedChunks = await retrieveChunks(embedding, chatId, 5);

      const history = await retrieveHistory(chatId, message.id, 10);

      const messages = buildPrompt(retrievedChunks, history, content.trim());

      // 7. Generate the answer
      const answer = await generateAnswer(messages);

      // 8. Extract source references
      const citedSourceNumbers = new Set<number>();

      for (const match of answer.matchAll(/\[([^\]]+)\]/g)) {
        const citationText = match[1];

        // Only process brackets containing "Source" or "Sources".
        if (!/\bsources?\b/i.test(citationText)) continue;

        // Extract every source number inside the brackets.
        const numbers = citationText.match(/\d+/g) ?? [];

        for (const number of numbers) {
          citedSourceNumbers.add(Number(number));
        }
      }

      // 9. Map source numbers back to retrieved chunks
      const citations = [...citedSourceNumbers]
        .filter(
          (source) =>
            Number.isInteger(source) &&
            source >= 1 &&
            source <= retrievedChunks.length,
        )
        .map((source) => {
          const chunk = retrievedChunks[source - 1];

          return {
            source,
            chunk_id: chunk.chunk_id,
            document_id: chunk.document_id,
            filename: chunk.original_filename,
            page_number: chunk.page_number,
          };
        });

      // 10. Save the assistant's response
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

      return NextResponse.json({
        message,
        assistantMessage,
      });
    } finally {
      // 11. Always reset the generation status
      const { error: generationEndError } = await supabase
        .from("chats")
        .update({
          generation_status: "idle",
        })
        .eq("id", chatId)
        .eq("user_id", user.id);

      if (generationEndError) {
        console.error("Error resetting generation status:", generationEndError);
      }
    }
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function retrieveChunks(
  embedding: number[],
  chatId: string,
  matchCount: number = 5,
) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const { data: savedChunks, error } = await supabase.rpc(
      "match_chat_document_chunks",
      {
        query_embedding: embedding,
        target_chat_id: chatId,
        match_count: matchCount,
      },
    );

    if (error) {
      throw error;
    }

    return savedChunks ?? [];
  } catch (error) {
    console.error("Error retrieving chunks:", error);
    throw new Error("Failed to retrieve chunks.");
  }
}

import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";

export async function retrieveHistory(
  chatId: string,
  currentMessageId: string,
  messageCount: number = 10,
) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const { data: history, error } = await supabase
      .from("chat_messages")
      .select("id, role, content, created_at")
      .eq("chat_id", chatId)
      .neq("id", currentMessageId)
      .order("created_at", { ascending: false })
      .limit(messageCount);

    if (error) {
      throw error;
    }

    return (history ?? []).reverse();
  } catch (error) {
    console.error("Error retrieving conversation history:", error);
    throw new Error("Failed to retrieve conversation history.");
  }
}

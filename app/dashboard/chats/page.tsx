"use client";

import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { testChat } from "@/utils/supabase/testChat";

type ExistingChats = {
  id: string;
  title: string;
};

export default function DashboardChats() {
  const supabase: SupabaseClient = useMemo(() => createClient(), []);

  const [existingChats, setExistingChats] = useState<ExistingChats[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  // const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  // async function handleTestChat() {
  //   try {
  //     await testChat();
  //     console.log("Test chat completed.");
  //   } catch (error) {
  //     console.error("Error creating test chat:", error);
  //   }
  // }
  useEffect(() => {
    async function fetchChats() {
      setLoadingFiles(true);
      setMessage("");

      const { data, error } = await supabase
        .from("chats")
        .select("id, title")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching chats:", error);
        setMessage("Could not load your chats.");
      } else {
        setExistingChats((data ?? []) as ExistingChats[]);
      }

      setLoadingFiles(false);
    }

    fetchChats();
  }, [supabase]);

  return (
    <div>
      {/* <h1>Chats</h1> */}
      {loadingFiles ? (
        <p>Loading chats...</p>
      ) : existingChats.length === 0 ? (
        <p>You have no chats yet.</p>
      ) : (
        <ul>
          {existingChats.map((chat) => (
            <li key={chat.id}>{chat.title}</li>
          ))}
        </ul>
      )}

      {/* <button onClick={handleTestChat}>Test chat creation</button> */}
    </div>
  );
}

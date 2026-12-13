"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";

type ExistingChats = {
  id: string;
  title: string;
  updated_at: string;
  generation_status: "idle" | "generating";
};

export default function DashboardChats() {
  const supabase: SupabaseClient = useMemo(() => createClient(), []);

  const [existingChats, setExistingChats] = useState<ExistingChats[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchChats() {
      setLoading(true);
      setErrorMessage("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        if (isMounted) {
          setErrorMessage(
            "Could not verify your account. Please sign in again.",
          );
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("chats")
        .select("id, title, updated_at, generation_status")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (!isMounted) return;

      if (error) {
        console.error("Error fetching chats:", error);
        setErrorMessage(
          "We couldn't load your conversations. Please try again.",
        );
      } else {
        setExistingChats((data ?? []) as ExistingChats[]);
      }

      setLoading(false);
    }

    fetchChats();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  const filteredChats = existingChats.filter((chat) =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase().trim()),
  );

  async function handleDeleteChat(chatId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation? This action cannot be undone.",
    );

    if (!confirmed) return;

    setDeletingChatId(chatId);
    setDeleteError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setDeleteError("Could not verify your account. Please sign in again.");
      setDeletingChatId(null);
      return;
    }

    const { data, error } = await supabase
      .from("chats")
      .delete()
      .eq("id", chatId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Error deleting chat:", error);
      setDeleteError("Could not delete this conversation. Please try again.");
      setDeletingChatId(null);
      return;
    }

    // Remove the deleted conversation from the UI.
    setExistingChats((prev) => prev.filter((chat) => chat.id !== chatId));

    // Update the recent chats in the sidebar.
    window.dispatchEvent(new Event("chat-updated"));

    setDeletingChatId(null);
  }

  function formatDate(date: string) {
    const chatDate = new Date(date);
    const now = new Date();

    const isToday = chatDate.toDateString() === now.toDateString();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const isYesterday = chatDate.toDateString() === yesterday.toDateString();

    if (isToday) {
      return `Today, ${chatDate.toLocaleTimeString([], {
        hour: "numeric",
        minute: "2-digit",
      })}`;
    }

    if (isYesterday) return "Yesterday";

    return chatDate.toLocaleDateString([], {
      day: "numeric",
      month: "short",
      year:
        chatDate.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  }

  return (
    <div className="w-full space-y-8 pb-8">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Your conversations
        </h1>
        <p className="mt-2 text-sm text-description">
          Pick up where you left off or find a previous conversation.
        </p>
      </div>

      {/* Search and count */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-description"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-xl border border-light-grey bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-description focus:border-foreground dark:bg-background"
          />
        </div>

        {!loading && (
          <p className="text-sm text-description">
            {existingChats.length}{" "}
            {existingChats.length === 1 ? "conversation" : "conversations"}
          </p>
        )}
      </div>
      {deleteError && (
        <p className="text-sm text-red-600" role="alert">
          {deleteError}
        </p>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-xl border border-light-grey bg-light-bg"
            />
          ))}
        </div>
      ) : errorMessage ? (
        /* Error state */
        <div className="rounded-xl border border-light-grey bg-white px-6 py-12 text-center dark:bg-background">
          <p className="text-sm text-description">{errorMessage}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition hover:opacity-80"
          >
            Try again
          </button>
        </div>
      ) : existingChats.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center rounded-xl border border-dashed border-light-grey bg-white px-6 py-16 text-center dark:bg-background">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-light-bg">
            <svg
              className="h-6 w-6 text-description"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
            </svg>
          </div>

          <h2 className="mt-4 text-base font-medium">No conversations yet</h2>
          <p className="mt-2 max-w-sm text-sm text-description">
            Once you start chatting with your documents, your conversations will
            appear here.
          </p>

          <Link
            href="/dashboard/documents"
            className="mt-6 rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-80"
          >
            Browse documents
          </Link>
        </div>
      ) : filteredChats.length === 0 ? (
        /* No search results */
        <div className="rounded-xl border border-dashed border-light-grey px-6 py-12 text-center">
          <p className="text-sm font-medium">No matching conversations</p>
          <p className="mt-2 text-sm text-description">
            Try searching with a different title.
          </p>
        </div>
      ) : (
        /* Chat cards */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredChats.map((chat) => (
            <div
              key={chat.id}
              className="relative min-h-32 rounded-xl border border-light-grey bg-white transition hover:border-foreground/30 hover:shadow-sm dark:bg-background"
            >
              {/* Delete button */}
              <button
                type="button"
                onClick={() => handleDeleteChat(chat.id)}
                disabled={
                  deletingChatId !== null ||
                  chat.generation_status === "generating"
                }
                aria-label={`Delete ${chat.title}`}
                title={
                  chat.generation_status === "generating"
                    ? "Cannot delete while a response is generating"
                    : "Delete conversation"
                }
                className="absolute cursor-pointer right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-description transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 dark:hover:bg-red-950/30"
              >
                {deletingChatId === chat.id ? (
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="red"
                    strokeWidth="2"
                  >
                    <circle cx="12" cy="12" r="9" opacity="0.25" />
                    <path d="M21 12a9 9 0 0 0-9-9" />
                  </svg>
                ) : (
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="red"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="m19 6-1 14H6L5 6" />
                    <path d="M10 11v5M14 11v5" />
                  </svg>
                )}
              </button>

              {/* Clickable conversation */}
              <Link
                href={`/dashboard/chats/${chat.id}`}
                className="group flex min-h-32 flex-col justify-between rounded-xl p-5 pr-14"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-light-bg">
                    <svg
                      className="h-4 w-4 text-description"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
                    </svg>
                  </div>

                  <h2 className="line-clamp-2 text-sm font-medium leading-6 transition group-hover:text-foreground">
                    {chat.title || "Untitled conversation"}
                  </h2>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs text-description">
                    {formatDate(chat.updated_at)}
                  </span>

                  {chat.generation_status === "generating" && (
                    <span className="flex items-center gap-1.5 text-xs font-medium text-description">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-foreground" />
                      Generating
                    </span>
                  )}
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

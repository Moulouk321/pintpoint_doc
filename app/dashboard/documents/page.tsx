"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

type DocumentStatus = "uploaded" | "processing" | "ready" | "failed";

type UploadedFile = {
  id: string;
  original_filename: string;
  file_size_bytes: number;
  storage_path: string;
  status: DocumentStatus;
  error_message: string | null;
};

export default function DashboardDocuments() {
  const supabase: SupabaseClient = useMemo(() => createClient(), []);

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const [creatingChatId, setCreatingChatId] = useState<string | null>(null);
  const creatingChatRef = useRef(false);

  useEffect(() => {
    async function fetchDocuments() {
      setLoadingFiles(true);
      setMessage("");

      const { data, error } = await supabase
        .from("documents")
        .select(
          "id, original_filename, file_size_bytes, storage_path, status, error_message",
        )
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching documents:", error);
        setMessage("Could not load your documents.");
      } else {
        setUploadedFiles((data ?? []) as UploadedFile[]);
      }

      setLoadingFiles(false);
    }

    fetchDocuments();
  }, [supabase]);

  async function handleDelete(file: UploadedFile) {
    setDeletingId(file.id);
    setMessage("");

    try {
      // Remove the original file from Supabase Storage.
      const { error: storageError } = await supabase.storage
        .from("Documents")
        .remove([file.storage_path]);

      if (storageError) throw storageError;

      // Delete the document record from the database.
      // Its extractions and chunks are deleted through
      // the database's ON DELETE CASCADE relationships.
      const { error: dbError } = await supabase
        .from("documents")
        .delete()
        .eq("id", file.id);

      if (dbError) throw dbError;

      setUploadedFiles((prev) => prev.filter((item) => item.id !== file.id));
    } catch (error) {
      console.error("Delete error:", error);
      setMessage("Could not delete the document.");
    } finally {
      setDeletingId(null);
    }
  }

  function formatFileSize(bytes: number) {
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  function getStatusLabel(status: DocumentStatus) {
    switch (status) {
      case "uploaded":
        return "Uploaded";
      case "processing":
        return "Processing";
      case "ready":
        return "Ready";
      case "failed":
        return "Failed";
    }
  }

  function getStatusColor(status: DocumentStatus) {
    switch (status) {
      case "ready":
        return "bg-green-100 text-green-700";
      case "processing":
      case "uploaded":
        return "bg-blue-100 text-blue-700";
      case "failed":
        return "bg-red-100 text-red-700";
    }
  }

  function renderDocument(file: UploadedFile) {
    return (
      <div
        key={file.id}
        className="flex min-h-32 flex-col justify-between gap-4 rounded-xl border border-light-grey bg-white p-5 transition hover:border-foreground/30 hover:shadow-sm dark:bg-second-background"
      >
        {/* Document information */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-light-bg dark:bg-background">
            <img
              src="/icons/doc-icon.svg"
              alt="Document"
              className="h-4 w-4 dark:invert"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="truncate text-sm font-medium text-foreground">
              {file.original_filename}
            </p>

            <p className="text-xs text-description">
              {formatFileSize(file.file_size_bytes)}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${getStatusColor(
              file.status,
            )}`}
          >
            {getStatusLabel(file.status)}
          </span>
        </div>

        {/* Error message */}
        {file.status === "failed" && (
          <p className="text-sm text-red-500">
            {file.error_message ||
              "We couldn't process this document. Please try uploading it again."}
          </p>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2">
          {file.status === "ready" && (
            <button
              type="button"
              onClick={() => handleStartChat(file)}
              disabled={creatingChatId !== null}
              title="Start a conversation"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition hover:bg-light-bg disabled:cursor-not-allowed disabled:opacity-50"
            >
              <img
                src="/icons/chat-icon.svg"
                alt="Chat"
                className="h-4 w-4 dark:invert"
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleDelete(file)}
            disabled={deletingId === file.id}
            title="Delete document"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/30"
          >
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
          </button>
        </div>
      </div>
    );
  }

  if (loadingFiles) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="flex min-h-32 animate-pulse flex-col justify-between gap-4 rounded-xl border border-light-grey bg-white p-5 dark:bg-second-background"
          >
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 rounded-lg bg-light-bg dark:bg-background" />

              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/3 rounded bg-light-grey" />
                <div className="h-2.5 w-1/3 rounded bg-light-grey" />
              </div>

              <div className="h-5 w-16 rounded-full bg-light-grey" />
            </div>

            <div className="flex justify-end gap-2">
              <div className="h-8 w-8 rounded-lg bg-light-grey" />
              <div className="h-8 w-8 rounded-lg bg-light-grey" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (message && uploadedFiles.length === 0) {
    return <p className="text-sm text-red-500">{message}</p>;
  }

  const readyFiles = uploadedFiles.filter((file) => file.status === "ready");

  const processingFiles = uploadedFiles.filter(
    (file) => file.status === "uploaded" || file.status === "processing",
  );

  const failedFiles = uploadedFiles.filter((file) => file.status === "failed");

  async function handleStartChat(file: UploadedFile) {
    // Prevent duplicate requests
    if (creatingChatRef.current) return;

    creatingChatRef.current = true;
    setCreatingChatId(file.id);
    setMessage("");

    try {
      // 1. Get the current user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("You must be logged in.");
      }

      // 2. Create a new chat
      const { data: chat, error: chatError } = await supabase
        .from("chats")
        .insert({
          user_id: user.id,
          title: file.original_filename,
        })
        .select("id")
        .single();

      if (chatError) throw chatError;

      // 3. Attach the selected document to the chat
      const { error: attachError } = await supabase
        .from("chat_documents")
        .insert({
          chat_id: chat.id,
          document_id: file.id,
          user_id: user.id,
        });

      if (attachError) throw attachError;

      // 4. Navigate to the new chat
      router.push(`/dashboard/chats/${chat.id}`);
    } catch (error) {
      console.error("Error creating chat:", error);
      setMessage("Could not start a chat. Please try again.");
    } finally {
      creatingChatRef.current = false;
      setCreatingChatId(null);
    }
  }

  return (
    <section className="flex flex-col gap-8 pb-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold text-foreground">
          Ready Documents ({readyFiles.length})
        </h2>
        <p className="text-sm text-description">
          View and manage your uploaded documents.
        </p>
      </div>
      {message && <p className="text-sm text-red-500">{message}</p>}

      {uploadedFiles.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-light-grey bg-white px-6 py-16 text-center dark:bg-background">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-light-bg">
            <img
              src="/icons/doc-icon.svg"
              alt="Documents Icon"
              className="h-6 w-6 dark:invert"
            />
          </div>

          <h2 className="mt-4 text-base font-medium">No Documents yet</h2>
          <p className="mt-2 max-w-sm text-sm text-description">
            Once you upload your documents, they will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Ready documents */}
          {readyFiles.length > 0 && (
            <div className="flex flex-col gap-4">
              {/* <h2 className="text-base font-semibold text-foreground">
                Ready documents ({readyFiles.length})
              </h2> */}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {readyFiles.map(renderDocument)}
              </div>
            </div>
          )}

          {/* Processing documents */}
          {processingFiles.length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-semibold text-foreground">
                Processing ({processingFiles.length})
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {processingFiles.map(renderDocument)}
              </div>
            </div>
          )}

          {/* Failed documents */}
          {failedFiles.length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-semibold text-foreground">
                Failed documents ({failedFiles.length})
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {failedFiles.map(renderDocument)}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

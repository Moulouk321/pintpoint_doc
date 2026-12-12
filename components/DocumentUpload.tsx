"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import IconBox from "@/components/icons/IconBox";
import { createClient } from "@/utils/supabase/client";

type UploadStatus = "uploading" | "processing" | "ready" | "failed";

type UploadedFile = {
  id: string;
  name: string;
  size: number;
  path: string | null;
  status: UploadStatus;
};

export default function DocumentUpload() {
  const router = useRouter();
  const supabase = createClient();
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const activeChatIdRef = useRef<string | null>(null);
  const chatCreationPromiseRef = useRef<Promise<string> | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatReady, setChatReady] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);

  function updateFile(id: string, updates: Partial<UploadedFile>) {
    setUploadedFiles((prev) =>
      prev.map((file) => (file.id === id ? { ...file, ...updates } : file)),
    );
  }

  async function handleUpload(
    file: File,
  ): Promise<{ id: string; name: string } | null> {
    setMessage("");

    const MAX_FILE_SIZE = 25 * 1024 * 1024;

    if (file.size > MAX_FILE_SIZE) {
      setMessage(`${file.name}: File must be 25 MB or smaller.`);
      return null;
    }

    const allowedExtensions = ["pdf", "txt", "docx"];
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!extension || !allowedExtensions.includes(extension)) {
      setMessage(`${file.name}: Please upload a PDF, TXT, or DOCX file.`);
      return null;
    }

    // Create a temporary ID for React state.
    const temporaryId = crypto.randomUUID();
    let documentId: string | null = null;
    let filePath: string | null = null;

    setUploadedFiles((prev) => [
      ...prev,
      {
        id: temporaryId,
        name: file.name,
        size: file.size,
        path: null,
        status: "uploading",
      },
    ]);

    try {
      // Get the currently logged-in user.
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("You must be logged in to upload documents.");
      }

      // Create a unique file path inside the user's folder.
      filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

      // Upload the file to Supabase Storage.
      const { error: storageError } = await supabase.storage
        .from("Documents")
        .upload(filePath, file);

      if (storageError) {
        throw storageError;
      }

      // Save the document metadata in the database.
      const { data: document, error: dbError } = await supabase
        .from("documents")
        .insert({
          user_id: user.id,
          original_filename: file.name,
          storage_path: filePath,
          mime_type: file.type || "application/octet-stream",
          file_size_bytes: file.size,
        })
        .select()
        .single();

      if (dbError) {
        await supabase.storage.from("Documents").remove([filePath]);
        filePath = null;
        throw dbError;
      }

      documentId = document.id;

      // Replace the temporary ID with the database document ID.
      updateFile(temporaryId, {
        id: document.id,
        path: filePath,
        status: "processing",
      });

      // Start document processing.
      const response = await fetch("/api/documents/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          documentId: document.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not process the document.");
      }

      // Processing completed successfully.
      updateFile(document.id, {
        status: "ready",
      });

      // Return the document ID only if processing succeeded.
      return {
        id: document.id,
        name: file.name,
      };
    } catch (error) {
      console.error(`Upload or processing error for ${file.name}:`, error);

      if (documentId) {
        updateFile(documentId, {
          status: "failed",
        });
      } else {
        updateFile(temporaryId, {
          status: "failed",
        });
      }

      return null;
    }
  }

  async function getOrCreateActiveChat(
    userId: string,
    title: string,
  ): Promise<string> {
    // Reuse the existing chat if one has already been created.
    if (activeChatIdRef.current) {
      return activeChatIdRef.current;
    }

    // If another upload is already creating a chat, wait for it.
    if (chatCreationPromiseRef.current) {
      return chatCreationPromiseRef.current;
    }

    // Otherwise, create the first chat for this page session.
    chatCreationPromiseRef.current = (async () => {
      const { data: chat, error } = await supabase
        .from("chats")
        .insert({
          user_id: userId,
          title,
        })
        .select("id")
        .single();

      if (error || !chat) {
        throw error || new Error("Could not create chat.");
      }

      activeChatIdRef.current = chat.id;
      setActiveChatId(chat.id);

      console.log("Active chat created:", chat.id);

      return chat.id;
    })();

    try {
      return await chatCreationPromiseRef.current;
    } catch (error) {
      // Allow another successful upload to retry chat creation.
      chatCreationPromiseRef.current = null;
      throw error;
    }
  }

  function generateChatTitle(documents: { id: string; name: string }[]) {
    const names = documents.map((document) =>
      document.name
        .replace(/\.[^/.]+$/, "")
        .replace(/[_-]+/g, " ")
        .trim(),
    );

    let title = "";

    if (names.length === 1) {
      title = names[0];
    } else if (names.length === 2) {
      title = `${names[0]} + ${names[1]}`;
    } else {
      title = `${names[0]}, ${names[1]} + ${names.length - 2} more`;
    }

    return title.length > 60 ? `${title.slice(0, 57)}...` : title;
  }

  async function handleUploadFiles(files: File[]) {
    // Upload and process all selected files independently.
    const results = await Promise.all(files.map((file) => handleUpload(file)));

    // Keep only successfully processed documents.
    const successfulDocuments = results.filter(
      (document): document is { id: string; name: string } => document !== null,
    );

    // Don't create a chat if every upload failed.
    if (successfulDocuments.length === 0) {
      return;
    }

    try {
      // Get the currently logged-in user.
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("You must be logged in to create a chat.");
      }

      // Use a title based on the first successful upload.
      const chatTitle = generateChatTitle(successfulDocuments);

      // Get the existing chat or create the first chat for this session.
      const chatId = await getOrCreateActiveChat(user.id, chatTitle);

      // Attach the successfully processed documents to that chat.
      const chatDocuments = successfulDocuments.map((document) => ({
        chat_id: chatId,
        document_id: document.id,
        user_id: user.id,
      }));

      // console.log("Chat attachment diagnostics:", {
      //   chatId,
      //   userId: user.id,
      //   documents: successfulDocuments,
      // });

      // const { data: existingChat, error: lookupError } = await supabase
      //   .from("chats")
      //   .select("id, user_id")
      //   .eq("id", chatId)
      //   .single();

      // console.log("Chat lookup:", {
      //   existingChat,
      //   lookupError,
      // });

      const { error: attachError } = await supabase
        .from("chat_documents")
        .insert(chatDocuments);

      if (attachError) {
        throw attachError;
      }
      setChatReady(true);

      console.log("Documents attached to active chat:", chatId);
    } catch (error) {
      console.error("Chat creation or attachment error:", error);

      setMessage(
        "Your documents were processed, but we could not add them to a chat. Please try again.",
      );
    }
  }

  async function handleDelete(file: UploadedFile) {
    setMessage("");

    // If the upload failed before a database record was created,
    // simply remove its temporary UI entry.
    if (!file.path) {
      setUploadedFiles((prev) => prev.filter((item) => item.id !== file.id));
      return;
    }

    setDeletingPath(file.path);

    try {
      const { error: storageError } = await supabase.storage
        .from("Documents")
        .remove([file.path]);

      if (storageError) throw storageError;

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
      setDeletingPath(null);
    }
  }

  function getStatusLabel(status: UploadStatus) {
    switch (status) {
      case "uploading":
        return "Uploading...";
      case "processing":
        return "Preparing document...";
      case "ready":
        return "Ready";
      case "failed":
        return "Processing failed";
    }
  }

  function getStatusColor(status: UploadStatus) {
    switch (status) {
      case "uploading":
      case "processing":
      case "ready":
        return "bg-green-600";
      case "failed":
        return "bg-red-600";
    }
  }

  function FileIcon({ name }: { name: string }) {
    const extension = name.split(".").pop()?.toLowerCase();

    if (extension === "pdf") {
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0">
          <path
            d="M5 2h9l5 5v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z"
            fill="#EF4444"
          />
          <path d="M14 2v5h5" fill="#FCA5A5" />
          <text
            x="12"
            y="16"
            textAnchor="middle"
            fontSize="6"
            fontWeight="bold"
            fill="white"
          >
            PDF
          </text>
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M6 2.75h8l5 5V21a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1Z" />
        <path d="M14 3v5h5M8 13h8M8 17h8" />
      </svg>
    );
  }

  function StatusIcon({ status }: { status: UploadStatus }) {
    if (status === "ready") {
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 text-green-500 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 2.5 2.5L16 9" />
        </svg>
      );
    }

    if (status === "failed") {
      return (
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 text-red-500 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5m0 3h.01" />
        </svg>
      );
    }

    return (
      <svg
        viewBox="0 0 24 24"
        className="w-4 h-4 text-green-500 shrink-0 animate-spin"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="9" opacity=".25" />
        <path d="M21 12a9 9 0 0 0-9-9" />
      </svg>
    );
  }

  return (
    <section className="flex flex-col items-center justify-center">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files);
          if (files.length) handleUploadFiles(files);
        }}
        className="p-12 w-full flex flex-col gap-4 items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer"
      >
        <IconBox>
          <img
            src="/icons/dash-upload.svg"
            alt="Upload Document Icon"
            className="dark:invert"
          />
        </IconBox>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,.docx"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) handleUploadFiles(files);
            e.target.value = "";
          }}
        />

        <div className="flex flex-col items-center justify-center gap-1">
          <p className="font-medium text-base text-foreground">
            Drag & drop your documents here or click to browse
          </p>

          <p className="text-gray-500 text-base font-normal">
            Supported formats: PDF, DOCX, TXT — up to 25 MB per file
          </p>

          {message && <p className="text-red-500 text-sm mt-4">{message}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-6 w-full">
        {uploadedFiles.map((file) => (
          <div key={file.id} className="flex flex-col gap-3 w-full">
            {/* File information */}
            <div className="flex items-center gap-3">
              <FileIcon name={file.name} />

              <div className="flex flex-col min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {file.name}
                </p>

                <p
                  className={`text-xs ${
                    file.status === "failed" ? "text-red-500" : "text-green-500"
                  }`}
                >
                  {getStatusLabel(file.status)}
                </p>
              </div>

              <div className="ml-auto flex items-center gap-3">
                <StatusIcon status={file.status} />

                <button
                  type="button"
                  onClick={() => handleDelete(file)}
                  disabled={
                    file.status === "uploading" ||
                    file.status === "processing" ||
                    deletingPath === file.path
                  }
                  className="text-gray-400 hover:text-red-500 disabled:opacity-50 cursor-pointer"
                  aria-label={`Delete ${file.name}`}
                >
                  {deletingPath === file.path ? "..." : "×"}
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-[7px] bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${getStatusColor(
                  file.status,
                )} ${
                  file.status === "uploading"
                    ? "w-1/3 animate-pulse"
                    : file.status === "processing"
                      ? "w-[45%] animate-pulse"
                      : "w-full"
                }`}
              />
            </div>
          </div>
        ))}
        {chatReady &&
          activeChatId &&
          uploadedFiles.some((file) => file.status === "ready") && (
            <button
              type="button"
              disabled={openingChat}
              onClick={() => {
                if (openingChat) return;

                setOpeningChat(true);
                router.push(`/dashboard/chats/${activeChatId}`);
              }}
              className="mt-8 px-6 py-3 rounded-lg bg-foreground text-background font-medium hover:opacity-90 transition-opacity max-w-62 ml-auto cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {openingChat ? "Opening chat..." : "Start chatting"}
            </button>
          )}
      </div>
    </section>
  );
}

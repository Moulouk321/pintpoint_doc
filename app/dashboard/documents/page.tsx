"use client";

import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";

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
        className="flex flex-col gap-3 p-4 border border-gray-200 rounded-lg"
      >
        <div className="flex items-center gap-3">
          <img
            src="/icons/doc-icon.svg"
            alt="Document"
            className="w-6 h-6 dark:invert"
          />

          <div className="flex flex-col min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {file.original_filename}
            </p>

            <p className="text-xs text-gray-500">
              {formatFileSize(file.file_size_bytes)}
            </p>
          </div>

          <span
            className={`ml-auto text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${getStatusColor(
              file.status,
            )}`}
          >
            {getStatusLabel(file.status)}
          </span>
        </div>

        {file.status === "failed" && (
          <p className="text-sm text-red-500">
            {file.error_message ||
              "We couldn't process this document. Please try uploading it again."}
          </p>
        )}

        <div className="flex justify-end gap-2">
          {file.status === "ready" && (
            <button
              type="button"
              disabled
              className="px-3 py-1.5 text-sm font-medium text-white bg-gray-400 rounded-lg opacity-70 cursor-not-allowed"
              title="Chat functionality will be available soon."
            >
              Chat
            </button>
          )}

          <button
            type="button"
            onClick={() => handleDelete(file)}
            disabled={deletingId === file.id}
            className="px-3 py-1.5 text-sm font-medium text-foreground border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-red-500 disabled:opacity-50 cursor-pointer"
          >
            {deletingId === file.id ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    );
  }

  if (loadingFiles) {
    return <p className="text-sm text-gray-500">Loading documents...</p>;
  }

  if (message && uploadedFiles.length === 0) {
    return <p className="text-sm text-red-500">{message}</p>;
  }

  const readyFiles = uploadedFiles.filter((file) => file.status === "ready");

  const processingFiles = uploadedFiles.filter(
    (file) => file.status === "uploaded" || file.status === "processing",
  );

  const failedFiles = uploadedFiles.filter((file) => file.status === "failed");

  return (
    <section className="flex flex-col gap-8">
      {message && <p className="text-sm text-red-500">{message}</p>}

      {uploadedFiles.length === 0 ? (
        <p className="text-sm text-gray-500">
          You haven't uploaded any documents yet.
        </p>
      ) : (
        <>
          {/* Ready documents */}
          {readyFiles.length > 0 && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-semibold text-foreground">
                Ready documents ({readyFiles.length})
              </h2>

              <div className="flex flex-col gap-3">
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

              <div className="flex flex-col gap-3">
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

              <div className="flex flex-col gap-3">
                {failedFiles.map(renderDocument)}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

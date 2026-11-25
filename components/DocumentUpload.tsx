"use client";

import { useState, useRef } from "react";
import IconBox from "@/components/icons/IconBox";
import { createClient } from "@/utils/supabase/client";

type UploadedFile = {
  name: string;
  size: number;
  path: string;
};

export default function DocumentUpload() {
  const supabase = createClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [deletingPath, setDeletingPath] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleUpload(file: File) {
    setUploading(true);
    setMessage("");

    try {
      // Check that the file has a supported extension
      const allowedExtensions = ["pdf", "txt", "docx"];
      const extension = file.name.split(".").pop()?.toLowerCase();

      if (!extension || !allowedExtensions.includes(extension)) {
        setMessage("Please upload a PDF, TXT, or DOCX file.");
        return;
      }

      // Get the currently logged-in user
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setMessage("You must be logged in to upload documents.");
        return;
      }

      // Create a unique file path inside the user's folder
      const filePath = `${user.id}/${crypto.randomUUID()}-${file.name}`;

      // Upload the file to Supabase Storage
      const { error } = await supabase.storage
        .from("Documents")
        .upload(filePath, file);

      if (error) {
        throw error;
      }

      setUploadedFiles((prev) => [
        ...prev,
        {
          name: file.name,
          size: file.size,
          path: filePath,
        },
      ]);
      setMessage("");
    } catch (error) {
      console.error("Upload error:", error);
      setMessage("Something went wrong while uploading.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(path: string) {
    setDeletingPath(path);
    setMessage("");

    try {
      const { error } = await supabase.storage.from("Documents").remove([path]);

      if (error) throw error;

      setUploadedFiles((prev) => prev.filter((file) => file.path !== path));
    } catch (error) {
      console.error("Delete error:", error);
      setMessage("Could not delete the document.");
    } finally {
      setDeletingPath(null);
    }
  }

  return (
    // <section className="flex flex-col gap-6">
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) handleUpload(file);
      }}
      className="p-12 flex flex-col gap-4 items-center justify-center border border-dashed border-gray-300 rounded-lg cursor-pointer"
    >
      <IconBox>
        <img src="/icons/dash-upload.svg" alt="Upload Document Icon" />
      </IconBox>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt,.docx"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />
      <div className="flex flex-col items-center justify-center gap-1">
        <p className="font-medium text-base text-foreground">
          Drag & drop your document here or click to browse
        </p>
        <p className="text-gray-500 text-base font-normal">
          Supported formats: PDF, DOCX, TXT — up to 25 MB per file
        </p>
        <p className="text-gray-500 text-sm font-normal mt-6">
          {uploading ? "Uploading..." : message || ""}
        </p>
        <div className="flex flex-col gap-3 mt-6">
          {uploadedFiles.map((file, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg"
            >
              <img
                src="/icons/doc-icon.svg"
                alt="Document"
                className="w-6 h-6 dark:invert"
              />

              <div className="flex flex-col">
                <p className="text-sm font-medium text-foreground">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>

              <span className="ml-auto text-sm text-green-600">Uploaded</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(file.path);
                }}
                disabled={deletingPath === file.path}
                className="ml-2 text-gray-400 hover:text-red-500 disabled:opacity-50 cursor-pointer"
                aria-label={`Delete ${file.name}`}
              >
                {deletingPath === file.path ? "..." : "×"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
    // </section>
  );
}

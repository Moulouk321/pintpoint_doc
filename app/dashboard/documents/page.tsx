"use client";

import { useState, useRef, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";

type UploadedFile = {
  id: string;
  original_filename: string;
  file_size_bytes: number;
};

export default function DashboardDocuments() {
  const supabase: SupabaseClient = createClient();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const [loadingFiles, setLoadingFiles] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchDocuments() {
      setLoadingFiles(true);

      const { data, error } = await supabase
        .from("documents")
        .select("id, original_filename, file_size_bytes")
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
  }, []);

  return (
    <section>
      {/* <div className="text">Documents</div> */}
      {loadingFiles ? (
        <p>Loading documents...</p>
      ) : (
        message ||
        uploadedFiles.map((file) => (
          <div
            key={file.id}
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg mb-4"
          >
            <img
              src="/icons/doc-icon.svg"
              alt="Document"
              className="w-6 h-6 dark:invert"
            />

            <div className="flex flex-col">
              <p className="text-sm font-medium text-foreground">
                {file.original_filename}
              </p>
              <p className="text-xs text-gray-500">
                {(file.file_size_bytes / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { extractText } from "@/utils/document-processing/extractText";
import { cookies } from "next/headers";
import { chunkText } from "@/utils/document-processing/chunkText";
import { generateEmbedding } from "@/utils/document-processing/generateEmbedding";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    // Verify the user is signed in.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be signed in." },
        { status: 401 },
      );
    }

    // Get the document ID sent by the client.
    const { documentId } = await request.json();

    if (typeof documentId !== "string" || !documentId) {
      return NextResponse.json(
        { error: "A document ID is required." },
        { status: 400 },
      );
    }

    // Fetch only this user's document metadata.
    const { data: document, error: documentError } = await supabase
      .from("documents")
      .select("id, original_filename, storage_path")
      .eq("id", documentId)
      .eq("user_id", user.id)
      .single();

    if (documentError || !document) {
      return NextResponse.json(
        { error: "Document not found." },
        { status: 404 },
      );
    }

    // Mark the document as processing.
    const { error: statusError } = await supabase
      .from("documents")
      .update({
        status: "processing",
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", document.id)
      .eq("user_id", user.id);

    if (statusError) {
      console.error("Could not update document status:", statusError);

      return NextResponse.json(
        { error: "Could not start document processing." },
        { status: 500 },
      );
    }

    try {
      // Download the file from the private Storage bucket.
      const { data: file, error: downloadError } = await supabase.storage
        .from("Documents")
        .download(document.storage_path);

      if (downloadError || !file) {
        return NextResponse.json(
          { error: "Could not download the document." },
          { status: 500 },
        );
      }

      // Convert the downloaded file to bytes and extract its text.
      const fileBytes = new Uint8Array(await file.arrayBuffer());
      const extraction = await extractText(
        fileBytes,
        document.original_filename,
      );

      // const { error: extractionError } = await supabase
      //   .from("document_extractions")
      //   .upsert(
      //     {
      //       document_id: document.id,
      //       extracted_text: extraction.text,
      //       extracted_pages: extraction.pages,
      //     },
      //     {
      //       onConflict: "document_id",
      //     },
      //   );

      // if (extractionError) {
      //   console.error("Extraction storage error:", extractionError);

      //   return NextResponse.json(
      //     { error: "Could not save the extracted text." },
      //     { status: 500 },
      //   );
      // }

      // Split the extracted text into chunks.
      const chunks = await chunkText(extraction.pages);

      // Generate an embedding for each chunk.
      const chunksWithEmbeddings: {
        chunk_index: number;
        page_number: number | null;
        content: string;
        embedding: number[];
      }[] = [];

      for (const chunk of chunks) {
        const embedding = await generateEmbedding(chunk.content);

        chunksWithEmbeddings.push({
          chunk_index: chunk.chunkIndex,
          page_number: chunk.pageNumber,
          content: chunk.content,
          embedding,
        });
      }

      // Delete previously stored chunks for this document.
      // const { error: deleteChunksError } = await supabase
      //   .from("document_chunks")
      //   .delete()
      //   .eq("document_id", document.id);

      // if (deleteChunksError) {
      //   console.error("Chunk deletion error:", deleteChunksError);

      //   return NextResponse.json(
      //     { error: "Could not replace the document chunks." },
      //     { status: 500 },
      //   );
      // }

      // // Prepare chunks for database storage.
      // // Insert the new chunks together with their embeddings.
      // if (chunksWithEmbeddings.length > 0) {
      //   const { error: chunksError } = await supabase
      //     .from("document_chunks")
      //     .insert(chunksWithEmbeddings);

      //   if (chunksError) {
      //     console.error("Chunk storage error:", chunksError);

      //     return NextResponse.json(
      //       { error: "Could not save the document chunks." },
      //       { status: 500 },
      //     );
      //   }
      // }

      // Save the extraction and chunks, and mark the document as ready.
      const { data: savedChunks, error: saveError } = await supabase.rpc(
        "save_document_processing",
        {
          p_document_id: document.id,
          p_extracted_text: extraction.text,
          p_extracted_pages: extraction.pages,
          p_chunks: chunksWithEmbeddings,
        },
      );

      if (saveError) {
        throw saveError;
      }

      return NextResponse.json({
        message: "Document processed successfully.",
        totalChunks: savedChunks,
      });
    } catch (error) {
      console.error("Document processing error:", error);

      // Mark the document as failed.
      const { error: updateError } = await supabase
        .from("documents")
        .update({
          status: "failed",
          error_message: "Document processing failed.",
          updated_at: new Date().toISOString(),
        })
        .eq("id", document.id)
        .eq("user_id", user.id);

      if (updateError) {
        console.error("Could not mark document as failed:", updateError);
      }

      return NextResponse.json(
        { error: "Could not process the document." },
        { status: 500 },
      );
    }
  } catch (error) {
    console.error("Document processing request error:", error);

    return NextResponse.json(
      { error: "Could not process the document." },
      { status: 500 },
    );
  }
}

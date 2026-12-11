import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ documentId: string }> },
) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    // 1. Authenticate the user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 },
      );
    }

    // 2. Get the document ID and requested page
    const { documentId } = await params;
    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page"));

    if (searchParams.has("page") && (!Number.isInteger(page) || page < 1)) {
      return NextResponse.json(
        { error: "Invalid page number." },
        { status: 400 },
      );
    }

    // 3. Verify that the document belongs to this user
    const { data: document, error: documentError } = await supabase
      .from("documents")
      .select("storage_path")
      .eq("id", documentId)
      .eq("user_id", user.id)
      .single();

    if (documentError || !document) {
      return NextResponse.json(
        { error: "Document not found." },
        { status: 404 },
      );
    }

    // 4. Generate a temporary signed URL
    const { data, error: urlError } = await supabase.storage
      .from("Documents")
      .createSignedUrl(document.storage_path, 60);

    if (urlError || !data) {
      console.error("Error creating document URL:", urlError);

      return NextResponse.json(
        { error: "Could not open this document." },
        { status: 500 },
      );
    }

    // 5. Add PDF page navigation when available
    const documentUrl = searchParams.has("page")
      ? `${data.signedUrl}#page=${page}`
      : data.signedUrl;

    return NextResponse.redirect(documentUrl);
  } catch (error) {
    console.error("Document opening error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 },
    );
  }
}

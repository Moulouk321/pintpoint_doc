import "server-only";
import mammoth from "mammoth";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

export async function extractText(
  fileBytes: Uint8Array,
  filename: string
): Promise<string> {
  const extension = filename.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    return new TextDecoder().decode(fileBytes);
  }

  if (extension === "docx") {
    const result = await mammoth.extractRawText({
      buffer: Buffer.from(fileBytes),
    });

    return result.value;
  }

  if (extension === "pdf") {
    const pdf = await getDocument({ data: fileBytes }).promise;
    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");

      pages.push(pageText);
    }

    return pages.join("\n\n");
  }

  throw new Error("Unsupported file type.");
}
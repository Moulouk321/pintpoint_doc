import "server-only";
import mammoth from "mammoth";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

type ExtractedPage = {
  pageNumber: number | null;
  text: string;
};

type ExtractionResult = {
  text: string;
  pages: ExtractedPage[];
};

export async function extractText(
  fileBytes: Uint8Array,
  filename: string,
): Promise<ExtractionResult> {
  const extension = filename.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    const text = new TextDecoder().decode(fileBytes);
    return {
      text,
      pages: [{ pageNumber: null, text }],
    };
  }

  if (extension === "docx") {
    const result = await mammoth.extractRawText({
      buffer: Buffer.from(fileBytes),
    });

    const text = result.value;

    return {
      text,
      pages: [{ pageNumber: null, text }],
    };
  }

  if (extension === "pdf") {
    const pdf = await getDocument({ data: fileBytes }).promise;
    const pages: ExtractedPage[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      const pageText = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");

      pages.push({
        pageNumber,
        text: pageText,
      });
    }

    return {
      text: pages.map((page) => page.text).join("\n\n"),
      pages,
    };
  }

  throw new Error("Unsupported file type.");
}

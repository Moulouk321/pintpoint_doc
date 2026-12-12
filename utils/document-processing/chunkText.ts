// import { AutoTokenizer } from "@huggingface/transformers";

// type ExtractedPage = {
//   pageNumber: number | null;
//   text: string;
// };

// type DocumentChunk = {
//   chunkIndex: number;
//   pageNumber: number | null;
//   content: string;
// };

// let tokenizerPromise: ReturnType<typeof AutoTokenizer.from_pretrained> | null =
//   null;

// async function getTokenizer() {
//   if (!tokenizerPromise) {
//     tokenizerPromise = AutoTokenizer.from_pretrained(
//       "Qwen/Qwen3-Embedding-0.6B",
//     );
//   }

//   return tokenizerPromise;
// }

// const CHUNK_SIZE = 500;
// const CHUNK_OVERLAP = 50;

// export async function chunkText(
//   pages: ExtractedPage[],
// ): Promise<DocumentChunk[]> {
//   const tokenizer = await getTokenizer();

//   const chunks: DocumentChunk[] = [];

//   for (const page of pages) {
//     const text = page.text.trim();

//     if (!text) continue;

//     const { input_ids } = tokenizer(text, {
//       add_special_tokens: false,
//     });
//     const tokens = input_ids.tolist()[0];

//     for (let i = 0; i < tokens.length; i += CHUNK_SIZE - CHUNK_OVERLAP) {
//       const chunkTokens = tokens.slice(i, i + CHUNK_SIZE);

//       const content = tokenizer.decode(chunkTokens, {
//         skip_special_tokens: true,
//       });

//       chunks.push({
//         chunkIndex: chunks.length,
//         pageNumber: page.pageNumber,
//         content,
//       });
//     }
//   }

//   return chunks;
// }

import { getTokenizer } from "./tokenizer";

type ExtractedPage = {
  pageNumber: number | null;
  text: string;
};

type DocumentChunk = {
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
};

const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;

export async function chunkText(
  pages: ExtractedPage[],
): Promise<DocumentChunk[]> {
  const tokenizer = await getTokenizer();

  const chunks: DocumentChunk[] = [];

  for (const page of pages) {
    const text = page.text.trim();

    if (!text) continue;

    const { ids: tokens } = tokenizer.encode(text, {
      add_special_tokens: false,
    });

    for (let i = 0; i < tokens.length; i += CHUNK_SIZE - CHUNK_OVERLAP) {
      const chunkTokens = tokens.slice(i, i + CHUNK_SIZE);

      const content = tokenizer.decode(chunkTokens, {
        skip_special_tokens: true,
      });

      chunks.push({
        chunkIndex: chunks.length,
        pageNumber: page.pageNumber,
        content,
      });
    }
  }

  return chunks;
}

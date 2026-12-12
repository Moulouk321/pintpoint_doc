// import { AutoTokenizer } from "@huggingface/transformers";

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

// export async function countTokens(text: string): Promise<number> {
//   const tokenizer = await getTokenizer();

//   const { input_ids } = tokenizer(text, {
//     add_special_tokens: false,
//   });

//   return input_ids.data.length;
// }

import { getTokenizer } from "./tokenizer";

export async function countTokens(text: string): Promise<number> {
  const tokenizer = await getTokenizer();

  const { ids } = tokenizer.encode(text, {
    add_special_tokens: false,
  });

  return ids.length;
}

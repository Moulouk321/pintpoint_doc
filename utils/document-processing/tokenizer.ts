import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { Tokenizer } from "@huggingface/tokenizers";

const MODEL_DIR = path.join(process.cwd(), "models", "qwen-tokenizer");

let tokenizerPromise: Promise<Tokenizer> | null = null;

async function loadTokenizer(): Promise<Tokenizer> {
  console.log("TOKENIZER: Loading local files...");

  const tokenizerPath = path.join(MODEL_DIR, "tokenizer.json");
  const configPath = path.join(MODEL_DIR, "tokenizer_config.json");

  const [tokenizerText, configText] = await Promise.all([
    readFile(tokenizerPath, "utf8"),
    readFile(configPath, "utf8"),
  ]);

  console.log("TOKENIZER: Files loaded.");

  const tokenizerJson = JSON.parse(tokenizerText);
  const tokenizerConfig = JSON.parse(configText);

  console.log("TOKENIZER: Initializing...");

  return new Tokenizer(tokenizerJson, tokenizerConfig);
}

export function getTokenizer(): Promise<Tokenizer> {
  if (!tokenizerPromise) {
    tokenizerPromise = loadTokenizer().catch((error) => {
      tokenizerPromise = null;
      throw error;
    });
  }

  return tokenizerPromise;
}

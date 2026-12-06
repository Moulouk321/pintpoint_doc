import { AutoTokenizer } from "@huggingface/transformers";

async function testTokenizer() {
  console.log("Loading Qwen tokenizer...");

  const tokenizer = await AutoTokenizer.from_pretrained(
    "Qwen/Qwen3-Embedding-0.6B",
  );

  console.log("Tokenizer loaded successfully!");

  const sampleText =
    "Artificial intelligence is changing software development.";

  const { input_ids } = tokenizer(sampleText);

  console.log("Original text:", sampleText);
  console.log("Token count:", input_ids.data.length);
  console.log("Token IDs:", input_ids.tolist());
}

testTokenizer().catch(console.error);

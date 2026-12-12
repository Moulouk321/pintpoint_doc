import "server-only";

const OLLAMA_URL = process.env.OLLAMA_BASE_URL;

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${OLLAMA_URL}/api/embed`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "qwen3-embedding:0.6b",
      input: text,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Embedding generation failed: ${response.status} ${response.statusText}`,
    );
  }

  const data = await response.json();

  return data.embeddings[0];
}

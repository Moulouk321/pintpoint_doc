export async function generateEmbedding(text: string) {
  const response = await fetch(`${process.env.OLLAMA_BASE_URL}/api/embed`, {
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
    throw new Error("Failed to generate embedding.");
  }

  const result = await response.json();

  return result.embeddings[0];
}

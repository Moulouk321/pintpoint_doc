// export async function generateEmbedding(text: string) {
//   const response = await fetch(`${process.env.OLLAMA_BASE_URL}/api/embed`, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: "qwen3-embedding:0.6b",
//       input: text,
//     }),
//   });

//   if (!response.ok) {
//     throw new Error("Failed to generate embedding.");
//   }

//   const result = await response.json();

//   return result.embeddings[0];
// }

export async function generateEmbedding(text: string) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  // Production: Cloudflare Workers AI
  if (accountId && apiToken) {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/qwen/qwen3-embedding-0.6b`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
        }),
      },
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        `Cloudflare embedding failed: ${JSON.stringify(result.errors ?? result)}`,
      );
    }

    const embedding = result.result?.data?.[0];

    if (!embedding || embedding.length !== 1024) {
      throw new Error("Invalid embedding returned by Cloudflare.");
    }

    return embedding;
  }

  // Local development: Ollama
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
    throw new Error("Failed to generate embedding using Ollama.");
  }

  const result = await response.json();

  return result.embeddings[0];
}

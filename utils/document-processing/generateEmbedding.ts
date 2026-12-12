// import "server-only";

// const OLLAMA_URL = process.env.OLLAMA_BASE_URL;

// export async function generateEmbedding(text: string): Promise<number[]> {
//   const response = await fetch(`${OLLAMA_URL}/api/embed`, {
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
//     throw new Error(
//       `Embedding generation failed: ${response.status} ${response.statusText}`,
//     );
//   }

//   const data = await response.json();

//   return data.embeddings[0];
// }

import "server-only";

type CloudflareEmbeddingResponse = {
  success: boolean;
  result?: {
    data?: number[][];
  };
  errors?: Array<{
    message: string;
  }>;
};

export async function generateEmbedding(text: string): Promise<number[]> {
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

    const result: CloudflareEmbeddingResponse = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        `Cloudflare embedding failed: ${JSON.stringify(
          result.errors ?? result,
        )}`,
      );
    }

    const embedding = result.result?.data?.[0];

    if (!embedding || embedding.length !== 1024) {
      throw new Error("Invalid embedding returned by Cloudflare.");
    }

    return embedding;
  }

  // Local development: Ollama
  const ollamaUrl = process.env.OLLAMA_BASE_URL;

  if (!ollamaUrl) {
    throw new Error("OLLAMA_BASE_URL is not configured.");
  }

  const response = await fetch(`${ollamaUrl}/api/embed`, {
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
  const embedding = data.embeddings?.[0];

  if (!embedding || embedding.length !== 1024) {
    throw new Error("Invalid embedding returned by Ollama.");
  }

  return embedding;
}

// type OllamaMessage = {
//   role: "system" | "user" | "assistant";
//   content: string;
// };

// type OllamaResponse = {
//   model: string;
//   message: {
//     role: string;
//     content: string;
//   };
//   done: boolean;
// };

// export async function generateAnswer(messages: OllamaMessage[]) {
//   try {
//     const response = await fetch(`${process.env.OLLAMA_BASE_URL}/api/chat`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         model: "qwen3:8b",
//         messages,
//         think: false,
//         stream: false,
//       }),
//     });

//     if (!response.ok) {
//       throw new Error(`Ollama request failed: ${response.status}`);
//     }

//     const result: OllamaResponse = await response.json();

//     return result.message.content;
//   } catch (error) {
//     console.error("Error generating answer:", error);
//     throw new Error("Failed to generate an answer.");
//   }
// }

type OllamaMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type OllamaResponse = {
  model: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
};

type CloudflareResponse = {
  success: boolean;
  result?: {
    response?: string;
    choices?: Array<{
      message?: {
        content?: string | null;
      };
    }>;
  };
  errors?: Array<{
    message: string;
  }>;
};

export async function generateAnswer(messages: OllamaMessage[]) {
  try {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    // Production: Cloudflare Workers AI
    if (accountId && apiToken) {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/zai-org/glm-4.7-flash`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages,
            max_tokens: 2048,
            temperature: 0.3,
            chat_template_kwargs: {
              enable_thinking: false,
            },
          }),
        },
      );

      const result: CloudflareResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          `Cloudflare request failed: ${JSON.stringify(
            result.errors ?? result,
          )}`,
        );
      }

      const answer =
        result.result?.response ??
        result.result?.choices?.[0]?.message?.content;

      if (typeof answer !== "string" || !answer.trim()) {
        console.error(
          "Unexpected Cloudflare response:",
          JSON.stringify(result, null, 2),
        );

        throw new Error("Cloudflare returned an empty answer.");
      }

      return answer.trim();
    }

    // Local development: Ollama
    const response = await fetch(`${process.env.OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "qwen3:8b",
        messages,
        think: false,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.status}`);
    }

    const result: OllamaResponse = await response.json();

    return result.message.content;
  } catch (error) {
    console.error("Error generating answer:", error);
    throw new Error("Failed to generate an answer.");
  }
}

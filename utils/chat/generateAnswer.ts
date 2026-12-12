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

export async function generateAnswer(messages: OllamaMessage[]) {
  try {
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

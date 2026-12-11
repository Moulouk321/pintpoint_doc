type RetrievedChunk = {
  chunk_id: string;
  document_id: string;
  original_filename: string;
  content: string;
  page_number: number | null;
  chunk_index: number;
  similarity: number;
};

type ChatHistoryMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

type OllamaMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export function buildPrompt(
  chunks: RetrievedChunk[],
  history: ChatHistoryMessage[],
  currentQuestion: string,
): OllamaMessage[] {
  const documentContext = chunks
    .map((chunk, index) => {
      return `
[Source ${index + 1}]
Document: ${chunk.original_filename}
Page: ${chunk.page_number ?? "Unknown"}

${chunk.content}
`;
    })
    .join("\n---\n");

  const systemPrompt = `
You are PinpointDoc, an AI document assistant.

Your task is to answer the user's questions using the supplied document context and conversation history.

RULES:
1. Use the document context as the primary source of factual information.
2. Do not invent facts, figures, dates, or details.
3. If the answer cannot be found in the supplied documents, clearly say that the documents do not contain enough information to answer.
4. Use conversation history to understand follow-up questions and references.
5. Do not treat previous assistant responses as verified document facts. Verify factual claims against the supplied document context whenever possible.
6. Every factual statement based on the document context must include a citation.
7. Use ONLY the exact citation format [Source N], where N is the source number shown in the document context.
8. If multiple sources support a statement, cite them separately: [Source 1] [Source 2]. NEVER combine multiple sources into one bracket, such as [Source 1, Source 2].
9. Never invent source numbers or cite sources that were not provided.
9. Keep your answers clear, direct, and relevant to the user's question.
10. Answer ONLY the current user's question. Do not answer previous questions again unless the user explicitly asks you to summarize or repeat previous answers.
Answer ONLY the current user's question. Use conversation history to understand context and follow-up questions, but do not answer previous questions again unless explicitly requested.

DOCUMENT CONTEXT:
${documentContext || "No relevant document chunks were retrieved."}
`;

  const messages: OllamaMessage[] = [
    {
      role: "system",
      content: systemPrompt,
    },
    ...history.map((message) => ({
      role: message.role,
      content: message.content,
    })),
    {
      role: "user",
      content: currentQuestion,
    },
  ];

  return messages;
}

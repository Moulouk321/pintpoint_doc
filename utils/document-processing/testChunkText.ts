import { chunkText } from "./chunkText";
import { countTokens } from "./countTokens";

async function testChunkText() {
  const sampleText = [
    {
      pageNumber: 1,
      text: "Artificial intelligence is changing software development. ".repeat(
        200,
      ),
    },
    {
      pageNumber: 2,
      text: "Machine learning is transforming technology. ".repeat(100),
    },
  ];

  const chunks = await chunkText(sampleText);

  console.log("Total chunks:", chunks.length);

  for (let index = 0; index < chunks.length; index++) {
    const chunk = chunks[index];

    console.log("--------------------");
    console.log("Chunk index:", chunk.chunkIndex);
    console.log("Page number:", chunk.pageNumber);
    console.log("Token count:", await countTokens(chunk.content));
    console.log("First 50 characters:", chunk.content.slice(0, 50));
    console.log("Last 50 characters:", chunk.content.slice(-50));
  }
}

testChunkText().catch(console.error);

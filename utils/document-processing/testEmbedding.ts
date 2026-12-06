import { generateEmbedding } from "./generateEmbedding";

async function testEmbedding() {
  const embedding = await generateEmbedding(
    "Employees receive 10 days of annual leave.",
  );

  console.log("Embedding dimensions:", embedding.length);
  console.log("First 10 values:", embedding.slice(0, 10));
}

testEmbedding().catch(console.error);

import { Chroma } from "@langchain/community/vectorstores/chroma";
import { embeddings } from "../embeddings/embeddings.js";

const vectorStore = new Chroma(embeddings, {
  collectionName: "physics_notes",
});

const question =
  process.argv[2] || "Why do passengers move forward when a bus stops?";

const results = await vectorStore.similaritySearchWithScore(question, 3);

console.log("Question:", question);

results.forEach(([doc, score], i) => {
  console.log(`\n--- Result ${i + 1} (distance: ${score.toFixed(3)}) ---`);
  console.log(doc.pageContent);
  console.log("Source:", doc.metadata.source);
});
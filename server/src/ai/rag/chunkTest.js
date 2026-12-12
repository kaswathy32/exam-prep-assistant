import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const docsFolder = path.resolve(__dirname, "../../../../documents");

const files = fs.readdirSync(docsFolder).filter((f) => f.endsWith(".txt"));

const docs = files.map(
  (file) =>
    new Document({
      pageContent: fs.readFileSync(path.join(docsFolder, file), "utf-8"),
      metadata: { source: file },
    })
);

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 100,
});

const chunks = await splitter.splitDocuments(docs);

console.log("Files read:", files);
console.log("Total chunks:", chunks.length);

chunks.slice(0, 3).forEach((chunk, i) => {
  console.log(`\n--- Chunk ${i + 1} (${chunk.pageContent.length} characters) ---`);
  console.log(chunk.pageContent);
  console.log("Metadata:", chunk.metadata);
});
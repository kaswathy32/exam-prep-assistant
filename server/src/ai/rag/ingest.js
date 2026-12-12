import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { embeddings } from "../embeddings/embeddings.js";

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

const vectorStore = new Chroma(embeddings, {
  collectionName: "physics_notes",
});

await vectorStore.addDocuments(chunks);

console.log(`Stored ${chunks.length} chunks in ChromaDB.`);
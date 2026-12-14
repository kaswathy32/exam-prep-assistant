import crypto from "node:crypto";
import path from "node:path";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { embeddings } from "../ai/embeddings/embeddings.js";
import { extractPdfPages } from "../ai/rag/pdfReader.js";
import { looksLikeInjection } from "../ai/guardrails/injectionGuard.js";
import DocumentRecord from "../models/DocumentRecord.js";
import { httpError } from "../utils/httpError.js";

const MAX_PAGES = 100;
const MAX_CHARS = 200_000;
const MAX_CHUNKS = 600;

const vectorStore = new Chroma(embeddings, { collectionName: "physics_notes" });
const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 500, chunkOverlap: 100 });

function safeName(originalName) {
  return path
    .basename(originalName)
    .replace(/[^A-Za-z0-9._ -]/g, "_")
    .slice(0, 100);
}

function detectType(buffer, name) {
  const looksLikePdf = buffer.subarray(0, 5).toString("latin1") === "%PDF-";
  const extension = path.extname(name).toLowerCase();

  if (looksLikePdf && extension === ".pdf") return "pdf";
  if (!looksLikePdf && extension === ".txt" && !buffer.subarray(0, 2000).includes(0)) return "txt";

  throw httpError(400, "Only real PDF or TXT files are allowed.");
}

export async function ingestUpload({ buffer, originalName, uploadedBy }) {
  const name = safeName(originalName);
  const type = detectType(buffer, name);

  const hash = crypto.createHash("sha256").update(buffer).digest("hex");
  const docId = hash.slice(0, 16);

  const existing = await DocumentRecord.findOne({ hash });
  if (existing) {
    throw httpError(409, `This file was already uploaded as "${existing.name}".`);
  }

  const pages =
    type === "pdf"
      ? await extractPdfPages(buffer, { maxPages: MAX_PAGES })
      : [{ page: null, text: buffer.toString("utf-8") }];

  const totalChars = pages.reduce((sum, p) => sum + p.text.length, 0);
  if (totalChars === 0) {
    throw httpError(422, "No readable text found. Scanned PDFs (pictures of pages) are not supported yet.");
  }
  if (totalChars > MAX_CHARS) {
    throw httpError(413, "This file has too much text. Please upload a smaller file.");
  }

  const docs = pages
    .filter((p) => p.text.length > 0)
    .map(
      (p) =>
        new Document({
          pageContent: p.text,
          metadata: { source: name, docId, ...(p.page ? { page: p.page } : {}) },
        })
    );

  const chunks = await splitter.splitDocuments(docs);
  if (type === "pdf") {
    for (const chunk of chunks) delete chunk.metadata.loc;
  }

  const safeChunks = chunks.filter((chunk) => !looksLikeInjection(chunk.pageContent));
  const skippedChunks = chunks.length - safeChunks.length;

  if (safeChunks.length === 0) {
    throw httpError(422, "No safe text could be taken from this file.");
  }
  if (safeChunks.length > MAX_CHUNKS) {
    throw httpError(413, "This file makes too many chunks. Please upload a smaller file.");
  }

  const ids = safeChunks.map((_, index) => `${docId}-${index}`);
  await vectorStore.addDocuments(safeChunks, { ids });

  try {
    return await DocumentRecord.create({
      name,
      docId,
      hash,
      type,
      pages: type === "pdf" ? pages.length : 0,
      chunks: safeChunks.length,
      skippedChunks,
      uploadedBy,
    });
  } catch (error) {
    await vectorStore.delete({ ids }).catch(() => {});
    throw error;
  }
}

export async function deleteDocument(id) {
  const record = await DocumentRecord.findById(id);
  if (!record) throw httpError(404, "Document not found");

  const ids = Array.from({ length: record.chunks }, (_, index) => `${record.docId}-${index}`);
  await vectorStore.delete({ ids });
  await record.deleteOne();
}
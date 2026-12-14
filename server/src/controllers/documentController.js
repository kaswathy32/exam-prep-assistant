import DocumentRecord from "../models/DocumentRecord.js";
import { ingestUpload, deleteDocument } from "../services/documentService.js";
import { objectIdSchema } from "../ai/guardrails/schemas.js";
import { httpError } from "../utils/httpError.js";

function summary(record) {
  return {
    id: String(record._id),
    name: record.name,
    type: record.type,
    pages: record.pages,
    chunks: record.chunks,
    skippedChunks: record.skippedChunks,
    createdAt: record.createdAt,
  };
}

export async function uploadDocument(req, res, next) {
  try {
    if (!req.file) throw httpError(400, "Please choose a PDF or TXT file.");

    const record = await ingestUpload({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
      uploadedBy: req.user.id,
    });

    res.status(201).json({ document: summary(record) });
  } catch (error) {
    next(error);
  }
}

export async function listDocuments(req, res, next) {
  try {
    const records = await DocumentRecord.find().sort({ createdAt: -1 });
    res.json({ documents: records.map(summary) });
  } catch (error) {
    next(error);
  }
}

export async function removeDocument(req, res, next) {
  try {
    const id = objectIdSchema.safeParse(req.params.id);
    if (!id.success) throw httpError(400, "Invalid document id.");

    await deleteDocument(id.data);
    res.json({ message: "Document deleted." });
  } catch (error) {
    next(error);
  }
}
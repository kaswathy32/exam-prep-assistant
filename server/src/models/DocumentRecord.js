import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 120 },
    docId: { type: String, required: true, unique: true },
    hash: { type: String, required: true, unique: true },
    type: { type: String, enum: ["pdf", "txt"], required: true },
    pages: { type: Number, default: 0 },
    chunks: { type: Number, required: true },
    skippedChunks: { type: Number, default: 0 },
    uploadedBy: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("DocumentRecord", documentSchema);
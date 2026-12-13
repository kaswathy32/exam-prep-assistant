import mongoose from "mongoose";

const markSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true, trim: true },
    mark: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true },
    marks: [markSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Progress", progressSchema);
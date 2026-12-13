import "../config/env.js";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Progress from "../models/Progress.js";

const data = [
  {
    studentId: "S101",
    marks: [
      { topic: "Motion", mark: 85 },
      { topic: "Newton's Laws", mark: 52 },
      { topic: "Units", mark: 78 },
    ],
  },
  {
    studentId: "S102",
    marks: [
      { topic: "Motion", mark: 45 },
      { topic: "Newton's Laws", mark: 70 },
      { topic: "Units", mark: 40 },
    ],
  },
];

await connectDB();

for (const item of data) {
  await Progress.updateOne({ studentId: item.studentId }, { $set: item }, { upsert: true });
}

console.log(`Seeded progress for ${data.length} students.`);
await mongoose.disconnect();
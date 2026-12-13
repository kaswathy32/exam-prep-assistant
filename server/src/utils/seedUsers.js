import "../config/env.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

// PRACTICE PASSWORDS ONLY. Never use passwords like these in a real app.
const users = [
  { name: "Anu", email: "anu@example.com", role: "student", studentId: "S101", password: "anu12345" },
  { name: "Ravi", email: "ravi@example.com", role: "student", studentId: "S102", password: "ravi12345" },
  { name: "Teacher Meera", email: "meera@example.com", role: "teacher", studentId: null, password: "teacher123" },
];

await connectDB();

for (const { password, ...details } of users) {
  const passwordHash = await bcrypt.hash(password, 10);

  await User.updateOne(
    { email: details.email },
    { $set: { ...details, passwordHash } },
    { upsert: true }
  );
}

console.log(`Seeded ${users.length} users.`);
await mongoose.disconnect();
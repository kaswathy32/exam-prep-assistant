import { llm } from "../llm/groqClient.js";

export async function generalAgent(question) {
  const response = await llm.invoke([
    [
      "system",
      `You are a friendly study helper at a tuition center.
Answer general questions and study tips in very simple English.
Keep answers short.
Do not pretend to know a student's marks, bookings or class notes.`,
    ],
    ["human", question],
  ]);

  return { answer: response.content };
}
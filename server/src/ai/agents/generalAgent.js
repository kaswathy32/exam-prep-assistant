import { llm } from "../llm/groqClient.js";

export async function generalAgent(question) {
  const response = await llm.invoke([
    [
      "system",
      `You are a friendly study helper at a tuition center.
Answer general questions and study tips in very simple English.
For questions about sports, news, people, or recent events, say you cannot check current facts and suggest a trusted source.
Only answer study tips and general learning questions.
Keep answers short.
Do not pretend to know a student's marks, bookings or class notes.`,
    ],
    ["human", question],
  ]);

  return { answer: response.content };
}
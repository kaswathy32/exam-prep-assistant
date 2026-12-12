import { answerFromNotes } from "../rag/ragAnswer.js";

export async function ragAgent(question) {
  return await answerFromNotes(question);
}
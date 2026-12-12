import { answerFromNotes } from "./ragAnswer.js";

const question =
  process.argv[2] || "Why do passengers move forward when a bus stops?";

const result = await answerFromNotes(question);

console.log("Question:", question);
console.log("\nAnswer:", result.answer);
console.log("\nSources:", JSON.stringify(result.sources, null, 2));
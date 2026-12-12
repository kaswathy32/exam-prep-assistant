import { llm } from "./groqClient.js";

const response = await llm.invoke([
  ["system", "You are a friendly Physics teacher. Explain in very simple English."],
  ["human", "What is inertia?"],
]);

console.log(response.content);
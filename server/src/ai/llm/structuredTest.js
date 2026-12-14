import "dotenv/config";
import { llm } from "./groqClient.js";
import { doubtAnswerSchema } from "../guardrails/schemas.js";

const structuredLlm = llm.withStructuredOutput(doubtAnswerSchema, {
  name: "doubt_answer",
});

const result = await structuredLlm.invoke([
  ["system", "You are a friendly Physics teacher. Explain in very simple English."],
  ["human", "Why do we feel pushed forward when a bus stops?"],
]);

const check = doubtAnswerSchema.safeParse(result);

if (!check.success) {
  console.error("The AI reply is not valid:", check.error);
} else {
  console.log("Valid reply:", check.data);
}
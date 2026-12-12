import { llm } from "../llm/groqClient.js";
import { getStudentProgress, bookDoubtSession } from "./studentTools.js";

const toolsByName = { getStudentProgress, bookDoubtSession };
const llmWithTools = llm.bindTools([getStudentProgress, bookDoubtSession]);

const question = process.argv[2] || "How is student S101 doing in Physics?";

const messages = [
  [
    "system",
    "You are a helpful Physics assistant for a tuition center. Use tools when the student asks about progress or wants to book a session. Explain in very simple English.",
  ],
  ["human", question],
];

// Step 1: The AI decides if it needs a tool
const aiMessage = await llmWithTools.invoke(messages);
console.log("Tool calls the AI asked for:", aiMessage.tool_calls);

// If the AI did not ask for a tool, just show its answer
if (!aiMessage.tool_calls || aiMessage.tool_calls.length === 0) {
  console.log("Answer:", aiMessage.content);
  process.exit(0);
}

// Step 2: Our code runs the tools
const toolMessages = [];
for (const call of aiMessage.tool_calls) {
  const selectedTool = toolsByName[call.name];
  const toolMessage = await selectedTool.invoke(call);
  toolMessages.push(toolMessage);
}

// Step 3: Send the results back to the AI
const finalReply = await llmWithTools.invoke([
  ...messages,
  aiMessage,
  ...toolMessages,
]);

console.log("Final answer:", finalReply.content);
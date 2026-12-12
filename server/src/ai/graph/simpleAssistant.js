import { decideAgent } from "../agents/supervisor.js";
import { ragAgent } from "../agents/ragAgent.js";
import { toolAgent } from "../agents/toolAgent.js";
import { generalAgent } from "../agents/generalAgent.js";

export async function runAssistant(question, currentUser) {
  const route = await decideAgent(question);

  let result;
  if (route.agent === "rag") {
    result = await ragAgent(question);
  } else if (route.agent === "tool") {
    result = await toolAgent(question, currentUser);
  } else {
    result = await generalAgent(question);
  }

  return { route, ...result };
}
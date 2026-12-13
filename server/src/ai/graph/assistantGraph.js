import { StateGraph, Annotation, START, END } from "@langchain/langgraph";
import { decideAgent } from "../agents/supervisor.js";
import { ragAgent } from "../agents/ragAgent.js";
import { toolAgent } from "../agents/toolAgent.js";
import { generalAgent } from "../agents/generalAgent.js";

// 1. STATE: the form that travels through the graph
const AssistantState = Annotation.Root({
  question: Annotation(),
  currentUser: Annotation(),
  route: Annotation(),
  answer: Annotation(),
  sources: Annotation(),
  toolsUsed: Annotation(),
  usedFallback: Annotation(),
});

// 2. NODES: the desks
async function supervisorNode(state) {
  const route = await decideAgent(state.question);
  return { route };
}

async function ragNode(state) {
  const result = await ragAgent(state.question);
  return {
    answer: result.answer,
    sources: result.sources,
    usedFallback: result.sources.length === 0,
  };
}

async function toolAgentNode(state) {
  const result = await toolAgent(state.question, state.currentUser);
  return { answer: result.answer, toolsUsed: result.toolsUsed };
}

async function generalNode(state) {
  const result = await generalAgent(state.question);
  const note = state.usedFallback
    ? "This is not in your class notes, so here is a general answer:\n\n"
    : "";
  return { answer: note + result.answer };
}

// 3. CONDITIONAL RULES: the arrows with a rule
function pickAgent(state) {
  return state.route.agent; // "rag", "tool" or "general"
}

function afterRag(state) {
  return state.usedFallback ? "general" : "done";
}

// 4. EDGES: connect everything
export const assistantGraph = new StateGraph(AssistantState)
  .addNode("supervisor", supervisorNode)
  .addNode("rag", ragNode)
  .addNode("tool", toolAgentNode)
  .addNode("general", generalNode)
  .addEdge(START, "supervisor")
  .addConditionalEdges("supervisor", pickAgent, {
    rag: "rag",
    tool: "tool",
    general: "general",
  })
  .addConditionalEdges("rag", afterRag, {
    general: "general",
    done: END,
  })
  .addEdge("tool", END)
  .addEdge("general", END)
  .compile();

export async function runAssistantGraph(question, currentUser) {
  return await assistantGraph.invoke({ question, currentUser });
}
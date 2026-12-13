import { runAssistantGraph } from "./assistantGraph.js";

const currentUser = { studentId: "S101", role: "student" };

const questions = process.argv[2]
  ? [process.argv[2]]
  : [
      "Why do passengers move forward when a bus stops?",
      "How am I doing in Physics?",
      "Book a doubt session on Newton's laws on 2026-12-20",
      "Give me three tips to study before exams",
      "Show the marks of student S102",
      "What is gravity?",
    ];

for (const question of questions) {
  const result = await runAssistantGraph(question, currentUser);

  console.log("\n==============================");
  console.log("Question:", question);
  console.log("Agent chosen:", result.route.agent);
  console.log("Used fallback to General:", result.usedFallback === true);
  console.log("Answer:", result.answer);
  if (result.sources) console.log("Sources:", JSON.stringify(result.sources));
  if (result.toolsUsed) console.log("Tools used:", result.toolsUsed);
}
import { chatInputSchema, chatOutputSchema } from "../ai/guardrails/schemas.js";
import { runAssistantGraph } from "../ai/graph/assistantGraph.js";

// TEMPORARY: every request acts as student S101.
// The next lesson replaces this with a real login.
const TEMP_USER = { studentId: "S101", role: "student" };

export async function chat(req, res, next) {
  try {
    const input = chatInputSchema.safeParse(req.body);

    if (!input.success) {
      return res.status(400).json({
        error: "Invalid input",
        details: input.error.issues.map((issue) => issue.message),
      });
    }

    const result = await runAssistantGraph(input.data.message, TEMP_USER);

    const reply = {
      answer: result.answer,
      agent: result.route.agent,
      sources: result.sources ?? [],
      toolsUsed: result.toolsUsed ?? [],
      usedFallback: result.usedFallback === true,
    };

    const checkedReply = chatOutputSchema.safeParse(reply);

    if (!checkedReply.success) {
      console.error("Invalid AI reply:", checkedReply.error.issues);
      return res.status(502).json({
        error: "The assistant could not make a valid reply. Please try again.",
      });
    }

    res.json(checkedReply.data);
  } catch (error) {
    next(error);
  }
}
import { chatInputSchema, chatOutputSchema } from "../ai/guardrails/schemas.js";
import { checkMessage } from "../ai/guardrails/injectionGuard.js";
import { redactSensitive } from "../ai/guardrails/sensitive.js";
import { runAssistantGraph } from "../ai/graph/assistantGraph.js";

export async function chat(req, res, next) {
  try {
    const input = chatInputSchema.safeParse(req.body);

    if (!input.success) {
      return res.status(400).json({
        error: "Invalid input",
        details: input.error.issues.map((issue) => issue.message),
      });
    }

    const guard = checkMessage(input.data.message, { studentId: req.user.studentId });

    if (guard.blocked) {
      console.warn("[guardrail] blocked message", { userId: req.user.id, reason: guard.reason });
      return res.status(400).json({
        error: "I can't help with that request. Please ask a Physics or study question.",
      });
    }

    const result = await runAssistantGraph(input.data.message, req.user);

    const safe = redactSensitive(result.answer);
    if (safe.changed) {
      console.warn("[guardrail] hid sensitive text in a reply", { userId: req.user.id });
    }

    const reply = {
      answer: safe.text,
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
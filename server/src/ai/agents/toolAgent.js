import { lockStudentId } from "../tools/lockStudent.js";
import { ToolMessage } from "@langchain/core/messages";
import { llm } from "../llm/groqClient.js";
import { getStudentProgress, bookDoubtSession } from "../tools/studentTools.js";

const toolsByName = { getStudentProgress, bookDoubtSession };
const llmWithTools = llm.bindTools([getStudentProgress, bookDoubtSession]);

export async function toolAgent(question, currentUser) {
  const messages = [
    [
      "system",
      `You are a helpful assistant for a tuition center.
Use tools when the student asks about progress or wants to book a doubt session.
The logged-in student is ${currentUser.studentId}. Help only this student.
If the student asks about another student, politely refuse.
You cannot send notifications. After a booking, say the teacher must approve it and the student can check the status in My Bookings.
Show marks exactly as given by the tool. Do not add units like % or /100.
Explain in very simple English.`,
    ],
    ["human", question],
  ];

  const aiMessage = await llmWithTools.invoke(messages);

  if (!aiMessage.tool_calls || aiMessage.tool_calls.length === 0) {
    return { answer: aiMessage.content, toolsUsed: [] };
  }

  const toolMessages = [];

  for (const call of aiMessage.tool_calls) {
    try {
      const selectedTool = toolsByName[call.name];

      // Safety lock: always use the logged-in student's ID.
            const safeCall = lockStudentId(call, currentUser);

      toolMessages.push(await selectedTool.invoke(safeCall));
    } catch (error) {
      toolMessages.push(
        new ToolMessage({
          tool_call_id: call.id,
          content: JSON.stringify({ error: `The tool could not run: ${error.message}` }),
        })
      );
    }
  }

  const finalReply = await llmWithTools.invoke([
    ...messages,
    aiMessage,
    ...toolMessages,
  ]);

  return {
    answer: finalReply.content,
    toolsUsed: aiMessage.tool_calls.map((c) => c.name),
  };
}
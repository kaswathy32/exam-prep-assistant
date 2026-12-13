import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { callMcpTool } from "../mcp/mcpClient.js";

export const getFormulas = tool(
  async ({ topic }) => callMcpTool("get_formulas", { topic }),
  {
    name: "getFormulas",
    description:
      "Get the formula sheet for a Physics topic (motion, newtons laws, units) from the exam tools MCP server.",
    schema: z.object({
      topic: z.string().trim().min(1).max(50).describe("The Physics topic, for example Motion"),
    }),
  }
);

export const getExamNotices = tool(
  async () => callMcpTool("get_exam_notices"),
  {
    name: "getExamNotices",
    description: "Get upcoming exam dates and notices from the exam tools MCP server.",
    schema: z.object({}),
  }
);
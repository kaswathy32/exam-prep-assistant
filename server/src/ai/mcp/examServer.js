import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// SAMPLE DATA for practice. Replace with your real notes and dates later.
const FORMULAS = {
  motion: {
    topic: "Motion",
    formulas: [
      "speed = distance / time",
      "velocity = displacement / time",
      "a = (v - u) / t",
      "v = u + a t",
      "s = u t + 1/2 a t^2",
      "v^2 = u^2 + 2 a s",
    ],
  },
  "newtons-laws": {
    topic: "Newton's Laws",
    formulas: [
      "F = m x a (second law)",
      "momentum p = m x v",
      "First law: no unbalanced force means no change in motion",
      "Third law: action and reaction are equal and opposite",
    ],
  },
  units: {
    topic: "Units",
    formulas: [
      "length: metre (m)",
      "mass: kilogram (kg)",
      "time: second (s)",
      "speed: m/s",
      "acceleration: m/s^2",
      "force: newton (N)",
    ],
  },
};

const NOTICES = [
  { date: "2026-12-22", notice: "Physics unit test: Motion and Newton's Laws" },
  { date: "2026-12-29", notice: "Doubt-clearing week starts" },
  { date: "2027-01-05", notice: "Model exam: all chapters" },
];

const server = new McpServer({ name: "exam-prep-tools", version: "1.0.0" });

server.registerTool(
  "get_formulas",
  {
    title: "Physics formula sheet",
    description: "Get the formula sheet for one Physics topic: motion, newtons laws, or units.",
    inputSchema: { topic: z.string().trim().min(1).max(50) },
  },
  async ({ topic }) => {
    const key = topic
      .toLowerCase()
      .replace(/[^a-z\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    const entry = FORMULAS[key];

    if (!entry) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `No formula sheet for "${topic}". Available topics: ${Object.keys(FORMULAS).join(", ")}`,
          },
        ],
      };
    }

    return { content: [{ type: "text", text: JSON.stringify(entry) }] };
  }
);

server.registerTool(
  "get_exam_notices",
  {
    title: "Exam notices",
    description: "Get the list of upcoming exam dates and notices at the tuition center.",
  },
  async () => ({
    content: [{ type: "text", text: JSON.stringify(NOTICES) }],
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("exam-prep-tools MCP server is running");
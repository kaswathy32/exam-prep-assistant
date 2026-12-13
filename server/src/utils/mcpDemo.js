import { listMcpTools, callMcpTool } from "../ai/mcp/mcpClient.js";

console.log("1) Tools offered by the MCP server:");
for (const tool of await listMcpTools()) {
  console.log("  -", tool.name, "|", tool.description);
}

console.log("\n2) get_formulas for \"Newton's Laws\":");
console.log(await callMcpTool("get_formulas", { topic: "Newton's Laws" }));

console.log("\n3) get_formulas for an unknown topic:");
console.log(await callMcpTool("get_formulas", { topic: "optics" }));

console.log("\n4) get_exam_notices:");
console.log(await callMcpTool("get_exam_notices"));

console.log("\n5) Bad input (empty topic):");
console.log(await callMcpTool("get_formulas", { topic: "" }));
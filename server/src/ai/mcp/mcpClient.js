import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_FILE = path.join(__dirname, "examServer.js");

async function withClient(work) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [SERVER_FILE],
  });
  const client = new Client({ name: "exam-prep-client", version: "1.0.0" });

  try {
    await client.connect(transport);
    return await work(client);
  } finally {
    await client.close();
  }
}

export async function listMcpTools() {
  return await withClient(async (client) => {
    const { tools } = await client.listTools();
    return tools;
  });
}

export async function callMcpTool(name, args = {}) {
  try {
    return await withClient(async (client) => {
      const result = await client.callTool({ name, arguments: args });
      const text = (result.content ?? [])
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("\n");

      return result.isError ? JSON.stringify({ error: text }) : text;
    });
  } catch (error) {
    console.error("MCP call failed:", error.message);
    return JSON.stringify({ error: "The MCP tool could not run." });
  }
}
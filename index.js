#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const PAUSED = new Set([
  "search_us_federal_register",
  "search_au_austender_contracts",
  "search_au_acnc_charities",
  "search_us_epa_echo_facilities",
  "search_eu_ema_medicines",
  "search_us_faa_aircraft"
]);
const NOTICE = "Federal Register, AusTender, ACNC, EPA, EMA and FAA searches are paused. This release provides status only. No data queries, credentials or paid runs are available.";

const server = new Server(
  {
    name: "global-regulatory-compliance-mcp-server",
    version: "1.0.1",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_regulatory_tools",
        description:
          "Show this release’s available data tools and service status. " + NOTICE,
        inputSchema: { type: "object", properties: {} },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  if (name === "list_regulatory_tools") {
    return {
      content: [{
        type: "text",
        text: JSON.stringify({
          provider: "kdata-works",
          status: "paused",
          notice: NOTICE,
          requiresEnv: null,
          tools: [],
        }),
      }],
    };
  }

  if (PAUSED.has(name)) {
    return {
      isError: true,
      content: [{ type: "text", text: `This search is paused. Refresh your tool list or call list_regulatory_tools.` }],
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Unknown tool: ${name}` }],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});

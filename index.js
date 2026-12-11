#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const APIFY_BASE = "https://api.apify.com/v2";

const ACTOR_TOOLS = [
  {
    "name": "search_us_federal_register",
    "actor": "kdata-works~us-federal-register-regulations-scraper",
    "description": "Export U.S. federal rules, proposed rules, notices and executive orders by agency, type, keyword and publication date. Includes comment deadlines and CFR citations.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "agencies": {
          "title": "Agency slugs",
          "description": "Official Federal Register agency slugs. Leave empty for any agency.",
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "documentType": {
          "title": "Document type",
          "description": "Filter by legal document type.",
          "type": "string",
          "enum": [
            "all",
            "rule",
            "proposed_rule",
            "notice",
            "presidential_document",
            "executive_order"
          ],
          "default": "all"
        },
        "keyword": {
          "title": "Keyword",
          "description": "Optional Federal Register search term, e.g. emissions.",
          "type": "string"
        },
        "lastDays": {
          "title": "Documents published in the last N days",
          "description": "Inclusive date window, including today or the specified end date. An explicit start date takes precedence.",
          "type": "integer",
          "default": 90,
          "minimum": 1,
          "maximum": 36500
        },
        "publishedFrom": {
          "title": "Published from",
          "description": "Inclusive date in YYYY-MM-DD format.",
          "type": "string"
        },
        "publishedTo": {
          "title": "Published to",
          "description": "Inclusive date in YYYY-MM-DD format. Defaults to today.",
          "type": "string"
        },
        "maxItems": {
          "title": "Max results",
          "description": "Stop after this many result rows.",
          "type": "integer",
          "default": 1000,
          "minimum": 1,
          "maximum": 1000000
        }
      },
      "required": []
    }
  },
  {
    "name": "search_au_austender_contracts",
    "actor": "kdata-works~au-austender-procurement-scraper",
    "description": "Export Australian Government contract notices with buyer, supplier, award value and procurement codes from the official AusTender API.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "noticeId": {
          "title": "Contract notice ID",
          "description": "Exact AusTender Contract Notice ID. If provided, replaces the date search.",
          "type": "string",
          "maxLength": 32
        },
        "dateField": {
          "title": "Date field",
          "description": "Contract notice date to search.",
          "type": "string",
          "enum": [
            "contractPublished",
            "contractLastModified",
            "contractStart",
            "contractEnd"
          ],
          "default": "contractPublished"
        },
        "dateFrom": {
          "title": "Start date",
          "description": "Inclusive UTC date in YYYY-MM-DD. Defaults to 13 days before the end date.",
          "type": "string"
        },
        "dateTo": {
          "title": "End date",
          "description": "Inclusive UTC date in YYYY-MM-DD. Defaults to today.",
          "type": "string"
        },
        "agency": {
          "title": "Buying agency",
          "description": "Case-insensitive substring of the buying agency name.",
          "type": "string",
          "maxLength": 250
        },
        "keyword": {
          "title": "Contract title keyword",
          "description": "Case-insensitive substring of the contract title.",
          "type": "string",
          "maxLength": 250
        },
        "maxItems": {
          "title": "Maximum results",
          "description": "Stop after this many matching dataset rows.",
          "type": "integer",
          "default": 1000,
          "minimum": 1,
          "maximum": 10000
        }
      },
      "required": []
    }
  },
  {
    "name": "search_au_acnc_charities",
    "actor": "kdata-works~au-acnc-charities-register-scraper",
    "description": "Export Australian registered charities by ABN, state, size or legal name. Includes registration dates and selected purposes.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "abn": {
          "title": "Australian Business Number",
          "description": "Exact 11-digit ABN. Spaces are accepted.",
          "type": "string",
          "maxLength": 20
        },
        "state": {
          "title": "Registered state or territory",
          "description": "Filter on the register’s State field.",
          "type": "string",
          "enum": [
            "",
            "ACT",
            "NSW",
            "NT",
            "QLD",
            "SA",
            "TAS",
            "VIC",
            "WA"
          ],
          "default": ""
        },
        "size": {
          "title": "Charity size",
          "description": "Filter on the ACNC reported charity size.",
          "type": "string",
          "enum": [
            "",
            "Small",
            "Medium",
            "Large"
          ],
          "default": ""
        },
        "keyword": {
          "title": "Legal name keyword",
          "description": "Case-insensitive substring of the registered charity name.",
          "type": "string",
          "maxLength": 250
        },
        "maxItems": {
          "title": "Maximum results",
          "description": "Stop after this many matching dataset rows.",
          "type": "integer",
          "default": 1000,
          "minimum": 1,
          "maximum": 100000
        }
      },
      "required": []
    }
  },
  {
    "name": "search_us_epa_echo_facilities",
    "actor": "kdata-works~us-epa-echo-facilities-scraper",
    "description": "Export EPA ECHO facility compliance and enforcement data by ZIP, state, NAICS code and significant noncompliance.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "state": {
          "title": "U.S. state or territory",
          "description": "Optional two-letter U.S. state or territory abbreviation.",
          "type": "string",
          "maxLength": 2
        },
        "zipCode": {
          "title": "Five-digit ZIP code",
          "description": "Use a ZIP code for a local search. Defaults to 77002 when no state is set.",
          "type": "string",
          "maxLength": 5
        },
        "naics": {
          "title": "NAICS code",
          "description": "Optional 2–6 digit NAICS industry code.",
          "type": "string",
          "maxLength": 6
        },
        "significantNoncompliance": {
          "title": "Significant noncompliance",
          "description": "Keep all facilities or only facilities with the indicated ECHO flag.",
          "type": "string",
          "enum": [
            "all",
            "yes",
            "no"
          ],
          "default": "all"
        },
        "maxItems": {
          "title": "Maximum results",
          "description": "Stop after this many matching dataset rows.",
          "type": "integer",
          "default": 1000,
          "minimum": 1,
          "maximum": 5000
        }
      },
      "required": []
    }
  },
  {
    "name": "search_eu_ema_medicines",
    "actor": "kdata-works~eu-ema-medicines-register-scraper",
    "description": "Export European Medicines Agency product names, active substances, status, ATC codes and authorisation dates.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "category": {
          "title": "Medicine category",
          "description": "Search human medicines, veterinary medicines or both.",
          "type": "string",
          "enum": [
            "all",
            "human",
            "veterinary"
          ],
          "default": "all"
        },
        "status": {
          "title": "Regulatory status",
          "description": "Optional exact EMA status, such as Authorised, Refused or Withdrawn. Case-insensitive.",
          "type": "string",
          "maxLength": 250
        },
        "keyword": {
          "title": "Product or substance keyword",
          "description": "Case-insensitive substring of the name, active substance or international nonproprietary name.",
          "type": "string",
          "maxLength": 250
        },
        "atcPrefix": {
          "title": "ATC prefix",
          "description": "Optional human ATC or veterinary ATCvet code prefix.",
          "type": "string",
          "maxLength": 10
        },
        "maxItems": {
          "title": "Maximum results",
          "description": "Stop after this many matching dataset rows.",
          "type": "integer",
          "default": 1000,
          "minimum": 1,
          "maximum": 10000
        }
      },
      "required": []
    }
  },
  {
    "name": "search_us_faa_aircraft",
    "actor": "kdata-works~us-faa-aircraft-registry-scraper",
    "description": "Export U.S. aircraft registration identifiers and technical attributes by N-number, manufacturer, model or manufacturing year.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "nNumber": {
          "title": "N-number",
          "description": "Optional exact U.S. registration number, such as N100AA.",
          "type": "string",
          "maxLength": 6
        },
        "manufacturer": {
          "title": "Manufacturer",
          "description": "Case-insensitive substring of the FAA manufacturer name.",
          "type": "string",
          "maxLength": 250
        },
        "model": {
          "title": "Model",
          "description": "Case-insensitive substring of the FAA model name.",
          "type": "string",
          "maxLength": 250
        },
        "year": {
          "title": "Manufacturing year",
          "description": "Optional four-digit manufacturing year.",
          "type": "string",
          "maxLength": 4
        },
        "maxItems": {
          "title": "Maximum results",
          "description": "Stop after this many matching dataset rows.",
          "type": "integer",
          "default": 1000,
          "minimum": 1,
          "maximum": 100000
        }
      },
      "required": []
    }
  }
];

const TOOL_MAP = new Map(ACTOR_TOOLS.map((t) => [t.name, t]));

const server = new Server(
  {
    name: "global-regulatory-compliance-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: ACTOR_TOOLS.map(({ name, description, inputSchema }) => ({
      name,
      description,
      inputSchema,
    })),
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  const def = TOOL_MAP.get(name);
  if (!def) {
    return {
      isError: true,
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
    };
  }

  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text:
            `Missing APIFY_TOKEN environment variable.\n` +
            `1. Get an Apify API token at https://console.apify.com/settings/integrations\n` +
            `2. Set APIFY_TOKEN in your MCP client config.\n` +
            `Actor page: https://apify.com/${def.actor.replace("~", "/")}`,
        },
      ],
    };
  }

  const endpoint = `${APIFY_BASE}/acts/${def.actor}/run-sync-get-dataset-items?format=json&clean=true`;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(120000),
    });

    const text = await res.text();
    if (!res.ok) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Apify API error (${res.status}): ${text.slice(0, 1000)}`,
          },
        ],
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }

    const summary = Array.isArray(parsed)
      ? { count: parsed.length, items: parsed.slice(0, 100) }
      : parsed;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(summary, null, 2),
        },
      ],
    };
  } catch (err) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Request failed for ${def.actor}: ${err instanceof Error ? err.message : String(err)}`,
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});

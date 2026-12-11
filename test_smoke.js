import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const serverName = "global-regulatory-compliance-mcp-server";
const cases = [
  {
    "name": "search_us_federal_register",
    "actor": "kdata-works~us-federal-register-regulations-scraper",
    "keys": [
      "agencies",
      "documentType",
      "keyword",
      "lastDays",
      "publishedFrom",
      "publishedTo",
      "maxItems"
    ],
    "args": {
      "agencies": [
        "environmental-protection-agency"
      ],
      "documentType": "proposed_rule",
      "lastDays": 30,
      "maxItems": 5
    }
  },
  {
    "name": "search_au_austender_contracts",
    "actor": "kdata-works~au-austender-procurement-scraper",
    "keys": [
      "noticeId",
      "dateField",
      "dateFrom",
      "dateTo",
      "agency",
      "keyword",
      "maxItems"
    ],
    "args": {
      "agency": "Department of Finance",
      "dateField": "contractPublished",
      "maxItems": 5
    }
  },
  {
    "name": "search_au_acnc_charities",
    "actor": "kdata-works~au-acnc-charities-register-scraper",
    "keys": [
      "abn",
      "state",
      "size",
      "keyword",
      "maxItems"
    ],
    "args": {
      "state": "NSW",
      "size": "Medium",
      "maxItems": 5
    }
  },
  {
    "name": "search_us_epa_echo_facilities",
    "actor": "kdata-works~us-epa-echo-facilities-scraper",
    "keys": [
      "state",
      "zipCode",
      "naics",
      "significantNoncompliance",
      "maxItems"
    ],
    "args": {
      "zipCode": "77002",
      "significantNoncompliance": "yes",
      "maxItems": 5
    }
  },
  {
    "name": "search_eu_ema_medicines",
    "actor": "kdata-works~eu-ema-medicines-register-scraper",
    "keys": [
      "category",
      "status",
      "keyword",
      "atcPrefix",
      "maxItems"
    ],
    "args": {
      "category": "human",
      "status": "Authorised",
      "atcPrefix": "N02",
      "maxItems": 5
    }
  },
  {
    "name": "search_us_faa_aircraft",
    "actor": "kdata-works~us-faa-aircraft-registry-scraper",
    "keys": [
      "nNumber",
      "manufacturer",
      "model",
      "year",
      "maxItems"
    ],
    "args": {
      "manufacturer": "Cessna",
      "year": "2000",
      "maxItems": 5
    }
  }
];
const indexPath = fileURLToPath(new URL("./index.js", import.meta.url));

function connect(env, args = [indexPath]) {
  const client = new Client({ name: "smoke-test", version: "1.0.0" });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args,
    env,
    stderr: "inherit",
  });
  return { client, transport };
}

function parseResult(result) {
  assert.notEqual(result.isError, true, result.content[0]?.text);
  assert.equal(result.content[0]?.type, "text");
  return JSON.parse(result.content[0].text);
}

const offline = connect({ APIFY_TOKEN: "" });
let toolCount;
try {
  await offline.client.connect(offline.transport, { timeout: 5000 });
  assert.equal(offline.client.getServerVersion()?.name, serverName);
  assert.equal(offline.client.getServerVersion()?.version, "1.0.0");

  const { tools } = await offline.client.listTools();
  toolCount = tools.length;
  assert.deepEqual(
    tools.map(({ name }) => name).sort(),
    cases.map(({ name }) => name).sort(),
  );
  for (const { name, keys } of cases) {
    const { inputSchema } = tools.find((tool) => tool.name === name);
    assert.equal(inputSchema.type, "object");
    assert.deepEqual(Object.keys(inputSchema.properties).sort(), [...keys].sort(), name);
    assert.deepEqual(inputSchema.required ?? [], [], name);
  }

  const missingToken = await offline.client.callTool({ name: cases[0].name });
  assert.equal(missingToken.isError, true);
  assert.match(missingToken.content[0].text, /Missing APIFY_TOKEN/);
} finally {
  await offline.client.close();
}

const mockApify = `
  globalThis.fetch = async (url, { method, headers, body }) => {
    const row = { url, method, authorization: headers.Authorization, args: JSON.parse(body) };
    return new Response(JSON.stringify([row]));
  };
  await import(${JSON.stringify(new URL("./index.js", import.meta.url).href)});
`;
const mocked = connect({ APIFY_TOKEN: "smoke-test-placeholder" }, [
  "--input-type=module", "--eval", mockApify,
]);
try {
  await mocked.client.connect(mocked.transport, { timeout: 5000 });
  for (const { name, actor, args } of cases) {
    const result = parseResult(await mocked.client.callTool({ name, arguments: args }));
    assert.deepEqual(result, {
      count: 1,
      items: [{
        url: `https://api.apify.com/v2/acts/${actor}/run-sync-get-dataset-items?format=json&clean=true`,
        method: "POST",
        authorization: "Bearer smoke-test-placeholder",
        args,
      }],
    });
  }
} finally {
  await mocked.client.close();
}

console.log(`SMOKE PASS: ${serverName} v1.0.0 | tools=${toolCount}`);

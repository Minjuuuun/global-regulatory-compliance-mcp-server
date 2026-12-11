# global-regulatory-compliance-mcp-server

An MIT-licensed Model Context Protocol (MCP) server with six tools for public regulatory and registry data. Each tool runs one [kdata-works Apify Actor](https://apify.com/kdata-works) and returns its dataset records.

## Included MCP tools

| MCP tool | Apify Actor | What it returns |
| --- | --- | --- |
| `search_us_federal_register` | [`us-federal-register-regulations-scraper`](https://apify.com/kdata-works/us-federal-register-regulations-scraper) | U.S. federal rules, proposed rules, notices, and executive orders. |
| `search_au_austender_contracts` | [`au-austender-procurement-scraper`](https://apify.com/kdata-works/au-austender-procurement-scraper) | Australian Government contract notices by notice ID, dates, agency, or title. |
| `search_au_acnc_charities` | [`au-acnc-charities-register-scraper`](https://apify.com/kdata-works/au-acnc-charities-register-scraper) | Registered Australian charities by business number, state, size, or legal name. |
| `search_us_epa_echo_facilities` | [`us-epa-echo-facilities-scraper`](https://apify.com/kdata-works/us-epa-echo-facilities-scraper) | U.S. EPA facility compliance and enforcement records by state, ZIP code, industry code, or significant noncompliance. |
| `search_eu_ema_medicines` | [`eu-ema-medicines-register-scraper`](https://apify.com/kdata-works/eu-ema-medicines-register-scraper) | European Medicines Agency register records by medicine category, authorisation status, keyword, or ATC prefix. |
| `search_us_faa_aircraft` | [`us-faa-aircraft-registry-scraper`](https://apify.com/kdata-works/us-faa-aircraft-registry-scraper) | U.S. aircraft identifiers and technical registry fields by registration number, manufacturer, model, or year. |

`tools/list` exposes the accepted parameters and defaults for each tool. The server passes arguments directly to Apify. `maxItems` limits the Actor run. A successful dataset response contains `count` for all rows received and `items` with up to the first 100 rows. Live runs can incur Apify charges.

Try `search_us_federal_register` with a small result limit.

```json
{
  "agencies": ["environmental-protection-agency"],
  "documentType": "proposed_rule",
  "lastDays": 30,
  "maxItems": 5
}
```

## Quick start

Install dependencies with `npm install` in this directory using Node.js 18 or newer. Get an API token from [Apify Console](https://console.apify.com/settings/integrations) and use it in your MCP client configuration.

```json
{
  "mcpServers": {
    "global-regulatory-compliance": {
      "command": "node",
      "args": ["/absolute/path/to/global-regulatory-compliance-mcp-server/index.js"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

The server communicates over standard input and output. For a Docker-based client configuration, build with `docker build -t global-regulatory-compliance-mcp .` and use `docker run --rm -i -e APIFY_TOKEN global-regulatory-compliance-mcp` with `APIFY_TOKEN` in the environment.

## Smoke test

Run `node test_smoke.js` after installing dependencies. The test starts the server over standard input and output, checks discovery of all six tool schemas and the missing-token response, and verifies the Actor URL and exact request body for each tool with a local mock. It uses no Apify credentials or credits.

## License

MIT

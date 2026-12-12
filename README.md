# global-regulatory-compliance-mcp-server

**Data searches are paused.** Federal Register, AusTender, ACNC, EPA, EMA and FAA searches are paused. This release provides status only. No data queries, credentials or paid runs are available.

This MCP server exposes one local status tool, `list_regulatory_tools`. It accepts no arguments and returns `status: "paused"`, a notice and an empty `tools` array. If an older client still shows a search, refresh its tool list. Cached search requests return a local error before any network activity.

## Check status locally

With Node.js 18 or newer, run `npm install` and point your MCP client at the following command.

```json
{
  "mcpServers": {
    "global-regulatory-compliance-mcp-server": {
      "command": "node",
      "args": [
        "/absolute/path/to/global-regulatory-compliance-mcp-server/index.js"
      ]
    }
  }
}
```

Call `list_regulatory_tools` with `{}`. No Apify setup is needed.

## Smoke test

Run `npm test` to check the status response, tool discovery and rejection of cached search calls without running any Actor.

## License

MIT

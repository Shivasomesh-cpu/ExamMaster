# Codebase intelligence for ExamMaster

ExamMaster can use [codebase-memory-mcp](https://github.com/DeusData/codebase-memory-mcp) as a local developer tool. It builds a knowledge graph of the frontend and backend so an MCP-compatible coding agent can search symbols, trace call paths, inspect architecture, and analyze changes without scanning every file.

This integration does not add a browser-facing feature or send source code to the ExamMaster backend. The MCP server runs locally and is only used by the developer's coding agent.

## Setup

Install the upstream server using its official installer, package manager, or a pre-built Windows binary. Make sure `codebase-memory-mcp` is available on `PATH`, then restart the MCP client. This repository includes `.mcp.json`, which registers the server for this project.

On Windows, the upstream project documents PowerShell installation and signed release archives. Review the installer or verify the release checksum before running downloaded binaries.

## Index this repository

From the repository root, ask the coding agent to index the project, or invoke the server's `index_repository` tool with:

```json
{
  "repo_path": "C:/path/to/ExamMaster",
  "name": "ExamMaster",
  "mode": "moderate"
}
```

Use `full` when semantic and similarity edges are needed; use `fast` for a quick structural refresh. The local index is intentionally ignored by Git.

## Useful investigations

Examples for this codebase:

- `get_architecture(project="ExamMaster", aspects=["all"])` — inspect frontend/backend boundaries, entry points, routes, dependencies, and hotspots.
- `search_graph(project="ExamMaster", query="quiz publish leaderboard")` — locate related symbols.
- `trace_path(project="ExamMaster", function_name="ExamMaster.src.services.api.apiPost", direction="inbound")` — find UI callers of the shared API helper.
- `trace_path(project="ExamMaster", function_name="ExamMaster.backend.src.server.generateQuizCode", direction="outbound")` — inspect backend dependencies.
- `query_graph(...)` — answer bounded multi-hop questions over the call/import graph.

Always verify important findings against the source, particularly before concluding that a symbol is unused or that an endpoint has no callers.

## Optional shared graph artifact

The upstream server can export `.codebase-memory/graph.db.zst` for teams that want to share an index. This project does not commit that artifact by default because it can become stale and may encode repository structure. Enable it only after reviewing the privacy, update, and merge implications.

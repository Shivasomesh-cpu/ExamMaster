# ExamMaster codebase guidance

This repository is indexed by `codebase-memory-mcp` when the MCP server is available.

## Repository discovery

- Prefer graph queries for code symbols, callers, callees, routes, and architecture.
- Use `search_graph` to locate functions, classes, interfaces, and entry points.
- Use `trace_path` for call-chain and impact analysis.
- Use `get_code_snippet` after locating the exact qualified symbol.
- Use ordinary text search only for string literals, configuration, documentation, and generated files.

The frontend is a React/Vite TypeScript app under `src/`. The backend is an Express/TypeScript service under `backend/src/`; its public API surface is primarily defined in `backend/src/server.ts`.

## Safety

- Do not commit `.codebase-memory/` local indexes unless a team-shared graph artifact is explicitly requested.
- Do not expose API keys, Firebase credentials, uploaded files, or SQLite data in graph artifacts or documentation.
- Verify graph findings against source before making changes, especially for negative claims such as dead code or missing callers.

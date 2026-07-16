# Codebase-memory integration plan

## Goal

Make ExamMaster easier and safer for AI-assisted development by connecting the repository to the local codebase-memory-mcp knowledge graph, without coupling the production app to the MCP server.

## Phases

1. **Project integration (completed in this slice)**
   - Add portable project-scoped MCP registration.
   - Add repository guidance for graph-first code discovery and safety boundaries.
   - Ignore local graph storage and document setup, indexing modes, and common investigations.

2. **Developer workflow hardening**
   - Add a small cross-platform helper or documented task for refreshing the index after dependency/API changes.
   - Add CI checks that validate `.mcp.json` and prevent secrets, uploads, database files, or graph artifacts from being packaged.
   - Decide whether a reviewed, team-shared graph artifact is useful for this repository.

3. **Architecture-aware maintenance**
   - Use architecture and trace reports to document the frontend API boundary and backend route/service boundary.
   - Add ADRs for significant changes discovered through graph-based impact analysis.
   - Use change-impact and dead-code analysis as review aids, with source verification before deletion or broad refactors.

4. **Optional visualization and automation**
   - Enable the upstream UI variant only for local development if the team wants a 3D graph view.
   - Consider scheduled/local watcher indexing after measuring resource use on developer machines.

## Acceptance criteria

- A developer can clone ExamMaster, install the upstream server, restart an MCP-compatible client, and see the project-scoped server.
- The repository documents how to index and query both `src/` and `backend/src/`.
- No production bundle, browser code, API endpoint, credential, uploaded file, or database depends on the MCP server.
- Local graph state is not accidentally committed.
- The existing frontend and backend build/lint behavior remains unchanged.

## Deferred decisions

- Whether to commit `.codebase-memory/graph.db.zst` for team bootstrap.
- Whether to install the optional graph visualization binary.
- Which CI provider and package manager workflow should own index refreshes.

# Everyday Writer

Plan, review and revise your writing in Codex, Claude or another MCP client.

```mermaid
flowchart TD
    A[Bring an idea or draft] --> B[Choose a voice and share context]
    B --> C{What do you need?}
    C -->|Plan| D[Outline the piece]
    C -->|Review| E[Find weak passages]
    C -->|Rewrite| F[Revise only what you ask for]
    D --> G[You decide what stays]
    E --> G
    F --> G
    G -->|Optional| H[Save or resume in Obsidian]
```

## Install

**Codex** · With Node.js 16+ and Git, run these commands, then open Codex and type `$ew`.

```sh
git clone https://github.com/Deupaxx/EveryDay-Writer.git
cd EveryDay-Writer
node bin/install.js install
```

**Claude Code** · Run both commands in Claude Code, then try `/ew:audit`.

```text
/plugin marketplace add Deupaxx/EveryDay-Writer
/plugin install ew@everyday-writer
```

[Claude App ZIP](docs/distribution.md#b-claude-app-custom-skill-install) · [Local MCP](https://github.com/Deupaxx/EveryDay-Writer/blob/main/mcp/README.md) · [Obsidian setup](docs/distribution.md#storage-and-second-brain-behavior)

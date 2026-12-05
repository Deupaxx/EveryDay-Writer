# Chapter resume pilot for Everyday Writer

Build handoff for 6.1 Terra. Deliver one local workflow for a novelist who closes a session mid-chapter and later asks “Where did I leave off?” Given the story folder and no chat history, Everyday Writer should identify the passage, recover the writer’s open question, and let the writer decide how to continue.

### 0. Start from the existing checkout

- The [product direction](../Everyday%20Writer%202.md) puts writer-owned memory, existing folder layouts, and explicit creative decisions first. The [world-builder reference](../skills/world-builder/obsidian-output.md) defines the story hub, continuity log, open questions, and update behavior. Use those conventions.
- The local entry points are the [master dispatch map](../SKILL.md) and the [world-builder modes](../skills/world-builder/SKILL.md). The [writing contract](../core/runtime-contract.md) governs edits. The [local MCP preview](../mcp/README.md) supplies public guidance. This pilot runs through the filesystem-capable local skill.
- Start with `git status --short`. This checkout has ongoing edits. Read the relevant sections and their current diffs before editing. Use the current working tree as the baseline.

### 1. Save a place

Add a short route for “save my place” and “resume this chapter.” When a writer asks to save, use the existing story hub’s optional `## Resume` section. Keep three items there: the chapter’s project-relative Markdown path, a short unique line copied from the stopping point, and the writer’s unresolved editorial question. An optional fourth item may reference one relevant existing note by relative path and heading. Use the writer’s existing folder and chapter names.

Use the local editing capability already available to the skill. On a second save, replace only the resume section and preserve the rest of the hub. If the passage or question is unclear, ask for the missing detail. A discussion, suggestion, or request to resume does not authorize a save or a change to canon.

Verify with a throwaway story folder. Save two different stopping points. Confirm there is one current checkpoint, the surrounding hub text is intact, and the chapter and continuity notes are byte-for-byte unchanged.

### 2. Resume with a small, deterministic read

Place one dependency-free, read-only Node helper alongside the world-builder skill. Give it the story-folder path as its argument. Have it read the checkpoint, resolve the named chapter under that folder, find the literal anchor, and return the chapter path, editorial question, and a short excerpt around the anchor. If a note is referenced, return a short excerpt from its named heading. Cap the two excerpts together at 4,000 characters. This is a proposed pilot limit for retrieved text, independent of the host’s token count.

Keep supported inputs to local Markdown inside the selected story folder. Resolve real paths before reading linked files, including on Windows. A missing checkpoint, moved chapter, or missing or repeated anchor should produce a specific recovery message, with no guessed passage or manuscript-wide search. If only the optional note is stale, return the chapter result and identify the stale reference.

Use `skills/world-builder/scripts/resume-chapter.js` and invoke it with Node using the script’s path relative to the installed skill and one quoted story-folder argument. The [installer](../bin/install.js) already copies nested skill files, and [package.json](../package.json) declares Node 16 or newer. Connect the helper to both local entry points so a normal resume request actually uses it. The response should name the passage and bring back the writer’s question. Reading the checkpoint must leave every file unchanged.

### 3. Prove that a fresh session can resume

- Create a small synthetic story with two chapters, one continuity note, and unrelated text containing a distinctive marker. Use a chapter filename with spaces. Exercise save, re-save, and resume through the local workflow. With only the folder and the request, verify the returned passage and question match the latest save and the marker never appears in the retrieved context.
- Add a focused helper regression test using a temporary directory. Cover stale or ambiguous anchors, a reference outside the folder, excerpt limits, and read-only behavior. Run it alongside `npm run check` and `npm run test:writing-boundary`. Verify the helper is included by the local skill installer.
- Compare the existing workflow and the new workflow on the same synthetic story, model, and resume request in fresh contexts. Record whether each finds the correct passage and question, any clarification turns, and input and output tokens separately when the client exposes them. Count the save turn separately so the upfront cost is visible. If host usage or a fresh host session is unavailable, report that gap and the measured retrieval size. A helper test alone does not establish model behavior or dollar savings.

**Delivery and spend.** Use Terra for the build and verification. The working estimate is 2–4 hours and 15k–40k total build tokens, with no model call inside the helper. Aim for the low end by doing one focused edit and running local checks. Keep broader manuscript indexing, other project types, and hosted or MCP file access for later decisions. Finish with changed files, test results, the cold-resume result, and measured cost evidence available from the host.

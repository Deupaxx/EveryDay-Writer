# Save and resume a chapter

Use this workflow in a filesystem-capable local client. Ask for the story folder if unknown. The story hub is `00 - Story Hub.md` in that folder. A request to save the place authorizes updating its Resume section.

For a save, identify an existing Markdown chapter inside the story folder, a short single line copied exactly from the stopping point that occurs once in the chapter, and the writer's unresolved editorial question. Ask for any missing information. An optional note is a project-relative Markdown path and an exact Markdown heading. Check paths resolve within the story folder. Verify the anchor is unique. Use this format with each value encoded as a JSON string on one line.

```markdown
## Resume

- Chapter: "Drafts/Chapter One.md"
- Anchor: "The door opened."
- Question: "Why does she hesitate?"
- Note: "02 - Continuity Log.md"
- Heading: "Unresolved details"
```

The Note and Heading lines are optional together. Append the section to an existing hub, or replace only its existing Resume section through the next level-two heading. Preserve all other content. Apply the path validation, no-replace creation and concurrent-edit checks in `core/obsidian-workspace.md` and `obsidian-output.md`. If the hub does not exist, create it only in the chosen folder with a title and this section. Tell the writer what was saved. A resume request alone does not authorize any write.

For a resume, run `node "<installed world-builder skill directory>/scripts/resume-chapter.js" "<story folder>"`, replacing the placeholders with actual paths. Use the script output to identify the passage and return the saved question. If the script reports an error, explain its recovery instructions. If the optional note is stale, share the passage and report the note issue. Do not search the manuscript for a substitute or invent the writer's intentions. Ask the writer how they wish to proceed.

The retrieved excerpts enter the AI client's context and may be sent to its provider. Resume does not update the continuity log, story canon, or any other file.

In the local MCP preview, use `resume_workspace_chapter` directly for a lookup. For an explicitly requested save, read the chapter with `read_workspace_note`, following continuation offsets to verify that the exact stopping line occurs once. The maximum line length is 300 UTF-16 code units. Use the writer’s question from the conversation or ask for it. Read the hub and use its version with `edit_workspace_note` to replace the unique Resume section. For a first checkpoint in an existing hub, anchor the insertion to a unique passage and preserve that passage. If the hub is absent, use `create_workspace_note`. Report a conflict and reread the hub before retrying. If the writer’s own checkpoint changed, reconcile it with them first.

If the MCP write tool is missing, or the host declines, cancels, or cannot collect approval, stop the save attempt. Show the proposed checkpoint in chat and tell the writer it is unsaved. Do not switch to shell commands, a script, or another editor to complete that write.

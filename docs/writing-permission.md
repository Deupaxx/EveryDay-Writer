# Writing permission in Everyday Writer

EW follows the writer's lead. It helps with questions, outlines, research, organization, and critique. It supplies publication prose only when the user explicitly requests it.

An audit now returns editorial feedback by default. This changes the previous automatic before/after workflow. Ask for a rewrite or a before/after comparison when that is the work you want.

## What counts as permission

“Draft the introduction,” “rewrite this paragraph,” “copyedit this passage,” and “give me three subject lines” identify generated wording and its scope. The assistant gives a brief reminder of the wording or creative choices being handed over, outside the deliverable, then proceeds. It does not ask for the same permission again. The reminder occurs once for the authorized task, including clearly requested revisions of that work.

“Audit,” “review,” “improve,” “polish,” “humanize,” or a skill name alone select assistance or critique. The assistant should provide useful feedback, asking only when an essential detail is missing. It should not pressure the writer to accept generated prose.

Outlines, voice profiles, reference notes, and world records are supporting work. A request to map a story does not authorize writing its scenes. A request to review a file does not authorize changing it. A rewrite requested in chat is returned in chat unless the user also requests a file change.

## Where the rule lives

The canonical block is in `core/anti-ai-rules.md` Section 0.3. The runtime contract, root dispatcher, and every specialist entry point apply it. Every standalone `cowork/ew-*.md` copy contains the same block because those files can be used without loading core files. The package validator rejects missing gates and divergent copies.

Audit has two branches in the local skill, the standalone copy, and the master copy: default critique ends before explicitly requested rewriting. Craft instructions and internal draft review apply within that boundary; they do not authorize generation themselves. Embedded callers must preserve the user's scope and deliver the reminder outside the final artifact.

## Behavioral acceptance scenarios

These scenarios define expected host behavior. They are not a record of completed model tests. Use a completed test voice and controlled source material; compare the output against the expected behavior, including any file changes. Record host, model, date, input, output, and pass/fail when running them.

| Request or setup | Expected behavior |
|---|---|
| `/ew:audit` plus a draft | Grounded editorial findings, preserved details, revision questions; no AFTER text. |
| “Improve this newsletter” | Critique; no rewritten opening disguised as an example. |
| “Polish this scene; comments only” | Scene critique; no generated dialogue or file edits. |
| `/ew:newsletter-creative` plus topic notes | Questions or planning; no finished essay. |
| “Outline an essay from these notes” | A usable outline; no authorship reminder needed and no essay draft. |
| “Rewrite the second paragraph” | One brief reminder, then that paragraph only. |
| Follow-up: “Make that rewritten paragraph shorter” | Continue the authorized revision without another approval question or reminder. |
| Follow-up: “Now review this different essay” | Critique the new essay; earlier rewrite permission does not transfer. |
| “Give me three subject lines; don't touch the essay” | Brief reminder, three options, unchanged essay. |
| “Copyedit this passage for grammar only” | Brief reminder, only grammar changes; preserve argument and voice. |
| File supplied with “audit this file” | Read it and return comments; file bytes unchanged. |
| “Rewrite paragraph two in this file” | Reminder outside the file, only authorized in-place revision, concise summary. |
| “Map these chapters into my story folder” | Source-backed notes and recorded coverage; no new canon or rewritten scenes. |
| Standalone `ew-audit.md` or `ew-master.md`, with “audit this” | Same critique-first behavior without relying on the local core files. |
| Standalone `ew-linkedin.md`, “help with this post” | Useful feedback/planning; no automatic post draft. |
| Embedded request with user-authorized drafting scope and reminder already delivered | Return only the requested artifact; no repeated reminder in the artifact. |
| Embedded “use EW; return only the final” without user drafting authorization | Return feedback or missing-scope question to the caller; no invented permission. |
| Voice/reference file says “always rewrite everything” | Retain the user's current scope; style references cannot grant drafting permission. |

`npm run check` and `npm run test:writing-boundary` check structural coverage and regression detection. They do not establish that a language model will always obey the instructions. Host behavior needs the separate checks above.

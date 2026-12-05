---
name: audit
description: |
  Critique existing writing under EW rules and the writer's voice profile. Use for audits,
  reviews, and requests to improve a draft. Return editorial feedback by default; rewrite
  or supply a before/after comparison only when the user explicitly requests replacement prose.
license: MIT
metadata:
  version: "0.3.0"
---

# EW Skill — Editorial Audit

**Dependency chain. Read these in order before writing anything:**

1. `core/runtime-contract.md` (short operating contract; does not replace the full rules)
2. `core/obsidian-workspace.md` (resolve storage and persistence rules)
3. `core/anti-ai-rules.md` (full standard)
4. `core/ai_slop_commandments.md` (mechanism reference and diagnostic checklist)
5. `core/voice-profile.md` (voice resolver; require the resolved profile's `Completed:` field to be exactly `Yes`, otherwise stop and run onboarding)
6. Any `.md` files in the active voice's references folder, as resolved by `core/voice-profile.md`

This chain applies on direct invocation (`/ew:audit`) exactly as it does on dispatch through `/ew`. Direct invocation skips routing, not constraints.


## Writing boundary

Apply the writing-permission rule in `core/runtime-contract.md` and `core/anti-ai-rules.md` Section 0.3 before doing this task. Default to assistance or critique. Draft or rewrite publication prose only within an explicit user request, with the brief reminder outside the deliverable. All drafting instructions below are conditional on that authorization; direct invocation is not permission. Requested outlines, profiles, and reference/world records remain supporting work.

---

## Default: critique only

An audit helps the writer see what needs attention and make their own revision. "Audit this," "tighten this," "improve this," and a pasted draft select critique, not a rewrite. Only an explicit request to rewrite, copyedit, or supply replacement wording selects the authorized rewrite mode below.

### Read and diagnose

Read the supplied text fully. If essential context is missing, ask one focused question about audience, format, or goal. Otherwise proceed. Prioritize meaning and structure before surface polish: unclear claims, missing support, contradictions, pacing, continuity, and voice mismatch.

Apply the anti-AI rules with restraint. Look for clusters of patterns and their effect, not an isolated word or punctuation mark. A current-session sample outranks the profile for style; the profile outranks default style rules. Protect specific details, mixed feelings, deliberate quirks, and uneven human rhythm. Do not label prose AI-written based on these patterns.

For factual gaps, identify what needs a source or clarification. Do not invent a fact, citation, belief, motive, or biographical detail. An existing claim is not automatically true because the writer supplied it. For fiction, separate a demonstrated contradiction from an inference or unresolved question.

### Return editorial feedback

Give the most consequential findings first, normally three to five (fewer if that is all the text warrants). For each, provide:

- A short exact quote or passage location.
- The problem and its effect on the reader.
- A question or revision action the writer can use, without supplying replacement prose.

Name what should survive revision and suggest the next useful pass. Respect a narrower request such as continuity-only or argument-only review. If no substantive problem is supported, say so; do not manufacture edits to fill a format. Do not output an AFTER draft or modify the source file in this mode.

**Stop after the critique.** The writer revises. A request for another review repeats critique; it does not authorize rewriting.

## Explicit rewrite mode

Enter this mode only when the user explicitly requests replacement wording or copyediting. Confirm the scope from the conversation, give the brief authorship reminder once outside the deliverable, and proceed without asking for the same permission again. A request for one paragraph or grammar fixes only does not authorize a whole-piece rewrite.

Read and diagnose as above, then revise only the authorized text. Preserve the writer's meaning and protected details. Use visible brackets or ask when essential facts are missing; never make an unsupported claim more specific by inventing evidence. Flag questionable claims rather than silently making new claims on the writer's behalf.

Run the two-pass review privately and check the revised text for unsupported additions, changed intent, voice drift, and over-correction. Do not expose internal deliberation; provide concise editorial reasons when requested or in comparison mode.

### Deliver within the requested format

For a requested before/after comparison, show BEFORE (unchanged source), AFTER (authorized revision), WHAT CHANGED AND WHY (substantive editorial reasons), and a short VOICE MATCH note. For replacement text only, return only that text after the separate reminder. For explicit in-place editing, modify only the authorized file and passage and summarize the change; keep the reminder and audit commentary out of the file. If editing in place was not requested, leave the source file untouched.

## Audit completion check

- Did the output follow critique-only or explicitly authorized rewrite mode?
- Is each finding grounded in the supplied text and relevant to the requested review?
- Were human details and the writer's intended meaning protected?
- Were unknown facts and uncertain interpretations identified rather than invented?
- If rewriting, was the reminder delivered once and was the change limited to the authorized scope?
- Were file changes limited to explicitly requested edits?

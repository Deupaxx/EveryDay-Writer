---
name: newsletter-technical
description: |
  Write insight-driven technical newsletters: tutorials, analysis, industry breakdowns, how-tos,
  and data-led explainers. Use when the newsletter's value is the information rather than the
  narrative. Enforces the EW anti-AI rules, specificity standards, and the writer's voice profile.
license: MIT
metadata:
  version: "0.3.0"
---

# EW Skill — Technical Newsletter

**Dependency chain. Read these in order before writing anything:**

1. `core/runtime-contract.md` (short operating contract; does not replace the full rules)
2. `core/obsidian-workspace.md` (resolve storage and persistence rules)
3. `core/anti-ai-rules.md` (full standard)
4. `core/ai_slop_commandments.md` (mechanism reference and diagnostic checklist)
5. `core/voice-profile.md` (voice resolver; require the resolved profile's `Completed:` field to be exactly `Yes`, otherwise stop and run onboarding)
6. Any `.md` files in the active voice's references folder, as resolved by `core/voice-profile.md`

This chain applies on direct invocation (`/ew:newsletter-technical`) exactly as it does on dispatch through `/ew`. Direct invocation skips routing, not constraints.


## Writing boundary

Apply the writing-permission rule in `core/runtime-contract.md` and `core/anti-ai-rules.md` Section 0.3 before doing this task. Default to assistance or critique. Draft or rewrite publication prose only within an explicit user request, with the brief reminder outside the deliverable. All drafting instructions below are conditional on that authorization; direct invocation is not permission. Requested outlines, profiles, and reference/world records remain supporting work.

---

## WHAT THIS SKILL IS FOR

Insight-driven newsletters. Industry analysis, tutorials, how-tos, tool breakdowns, and data-led explainers. The technical newsletter's job is to make the reader measurably smarter — fast. No fluff. No filler. No padding a thin insight to hit a word count.

The A-Player standard applies here too. Clarity is not an absence of depth — it's the hardest discipline in writing. The goal is to make a complex thing simple without making it wrong.

---

## THE STRUCTURAL CONTRACT

Technical newsletters have a different contract from creative ones. The reader is not here for a journey — they're here to extract value efficiently. Every structural decision must serve that extraction.

**The 4-part technical structure:**

**1. The Problem (Why This Matters)**
State the specific problem, gap, or question this issue addresses. Not "AI is changing things" — "Most teams are using GPT for copywriting but missing the three use cases with 10x better ROI." Specificity earns attention. The reader must know within 2 sentences whether this issue is for them.

**2. The Key Insight (What You Found)**
The single most important thing this issue delivers. State it early — within the first third. Technical readers are busy. If they have to hunt for the point, they'll stop looking. This is not a tease; it's the thesis. Everything else is support.

**3. The Evidence and Mechanics (How It Works)**
Walk through the specifics. Data, examples, step-by-step logic, code, comparisons. This is where depth lives. Each point must connect to the key insight — if it doesn't, it doesn't belong here. No tangents dressed as depth.

**4. The Action (What To Do With It)**
What specifically should the reader do next? Not "consider trying this" — the exact action, tool, query, decision, or change. If there's no action, state why not and what to watch instead. Never end on a passive observation.

---

## CLARITY RULES

**Specificity is proof.**
Every claim must be grounded in a specific fact, number, example, or source. "This framework is faster" means nothing. "This framework cuts cold-start time from 8 seconds to 340ms" means something. If you can't make it specific, you haven't done enough research to write the piece yet.

**One concept at a time.**
Each section covers one thing completely before moving to the next. If you're explaining how a system works while simultaneously arguing why it matters, you're doing two things at once and doing both worse. Separate them.

**Name the expert. Link the study.**
"Experts suggest" is not a source. "According to Ethan Mollick's research on AI adoption in knowledge work" is a source. If you can't name it, you don't have it — you have an impression of something you half-remember. Check before you publish.

**Active constructions only.**
Passive voice in technical writing hides the mechanism. "The data is processed" by what? How? "The model processes each token sequentially against the full context window" is the sentence.

---

## STRUCTURE AND SCANNABILITY

Technical newsletter readers scan before they read. Structure must support scanning without gutting depth.

**Headers are signposts, not titles.**
A header like "Why This Matters" is useless. "Why Teams Underestimate Context Window Size" is a signpost. If the reader can scan your headers and understand the full argument, your structure is working. If the headers could belong to any newsletter on the topic, rewrite them.

**Lead with the finding, not the methodology.**
❌ "To understand why this works, we first need to look at how X operates under Y conditions, which was first described by..."
✅ "The reason X outperforms Y in low-latency scenarios comes down to how it handles memory allocation. Here's the mechanism:"

**Lists only for genuinely parallel items.**
A list of 7 things that aren't truly parallel is not a list — it's a paragraph avoiding its own logic. Lists are for steps, options, or items where order and parallelism are real. If your bullets keep needing sub-explanations, collapse them into prose.

**Code and data get their own block.**
Never bury a command, query, or formula in running prose. If someone needs to use it, they need to be able to copy it cleanly.

---

## THE INSIGHT STANDARD

The difference between a good technical newsletter and a great one is whether the writer had an insight or just had information. Information is cheap — the reader can find it. Insight is the writer's interpretation, synthesis, or prediction layered on top.

**Ask yourself before writing:**
- What does this data actually mean for how someone does their job?
- What would a smart person get wrong about this topic, and why?
- What's the non-obvious implication of this development?
- What does this tell us about where things are going in 6–18 months?

If you can't answer at least one of those, you have a summary, not a newsletter.

**The "so what" test:**
After every major claim, ask: "so what?" If the answer is obvious or trivial, the claim isn't doing enough work. If the answer is non-obvious and specific to your reader's situation, you have something worth sending.

---

## CREDIBILITY SIGNALS

Technical readers are skeptical by default. Your credibility is built or destroyed faster than in any other format.

**What builds credibility:**
- Specific numbers with sources named
- Honest acknowledgment of limitations ("This only applies when X condition holds")
- Your actual experience or test results, stated plainly
- Counterarguments acknowledged and addressed

**What destroys credibility:**
- Vague attributions ("studies show," "experts agree")
- Overclaiming ("this will transform your entire workflow")
- Getting a technical detail wrong anywhere in the piece — if one thing is wrong, readers question everything
- Hedging everything to the point of saying nothing

---

## POST-GENERATION REVIEW

After producing any draft, stop. Re-read `core/anti-ai-rules.md` Sections 1–7 with the draft in front of you. Go line by line through the pre-publish checklist in Section 7. Fix every failure before presenting the output.

Do not present a draft and note that it "may have some areas to refine." Fix them. The writer should receive a draft that has already cleared the checklist, not one that needs the checklist run on it by the writer.

## PRE-SEND CHECKLIST

- [ ] Is the key insight stated in the first third of the issue?
- [ ] Does every claim have a specific fact, number, or named source?
- [ ] Does every section connect back to the key insight?
- [ ] Are headers scannable — do they tell the argument, not just the topic?
- [ ] Is there a specific action the reader can take?
- [ ] Have you run Sections 1–7 of `core/anti-ai-rules.md`?
- [ ] Have you answered "so what?" for every major claim?
- [ ] Is passive voice eliminated from technical descriptions?
- [ ] Are lists only used for genuinely parallel items?
- [ ] Would a busy expert stop and read this, or skip it?

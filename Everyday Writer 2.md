# **Everyday Writer 2.0 — Product Direction Addendum**

I want to clarify and expand the product direction before we make further architectural decisions.

Everyday Writer must not be primarily designed as a Substack growth tool or social media writing assistant.

The long-term objective is to build a comprehensive, open-source writing environment for serious writers across multiple disciplines.

Our intended audience includes novelists, nonfiction authors, essayists, screenwriters, poets, researchers, ghostwriters, journalists and newsletter writers.

Recent Google Search Console data from the original Everyday Writer launch article shows organic search interest in creative writing skills, book writing skills, scriptwriting skills and screenwriting skills for Claude.

This suggests that our architecture should accommodate substantial long-form creative projects rather than primarily short-form content generation.

Think of Everyday Writer as an intelligent development environment for writers.

## **Core systems**

The architecture should eventually accommodate:

1. Persistent writing project memory.  
2. Manuscript management and navigation.  
3. Story Bibles and fictional world management.  
4. Character profiles and relationship tracking.  
5. Narrative continuity and chronology checking.  
6. Specialized editorial modes.  
7. Writer voice preservation.  
8. Research and source management.  
9. Screenwriting and scriptwriting workflows.  
10. Obsidian and local knowledge management.  
11. Subscope and audience research.  
12. Write Path Illustrator.  
13. Publishing and manuscript preparation.

## **Project types**

Investigate a configurable project-type system that allows writers to initialize different writing environments based on their needs.

Potential project types include:

* Fiction and novels.  
* Nonfiction books.  
* Essays.  
* Screenplays.  
* Poetry collections.  
* Newsletter publications.  
* Ghostwriting and client projects.  
* Research projects.  
* General writing.

These project types should share the same underlying infrastructure while loading different skills, workflows, configuration defaults and optional directory structures.

Do not force writers to adopt a particular folder structure. Support existing writing environments wherever possible.

## **Long-form project intelligence**

A major product objective is allowing AI applications to work with manuscripts that exceed their practical context windows.

Investigate approaches for targeted document retrieval, project manifests, chapter summaries, structured project knowledge, character records, timeline records and other persistent context.

Prioritize simple, transparent, local-first approaches before introducing embeddings, vector databases or complex indexing infrastructure.

Clearly distinguish between author-confirmed facts, AI-generated suggestions and unresolved questions.

Do not silently modify established story canon or project decisions.

## **Editorial philosophy**

Everyday Writer should help people become better writers rather than generating finished writing on their behalf by default.

Develop distinct editorial workflows for developmental editing, structural editing, line editing, copy editing, proofreading, critical reading, beta reading and continuity review.

The system should be capable of criticizing a manuscript without automatically rewriting it.

Prioritize preserving the author's voice, individuality and creative control.

## **MCP architecture**

Maintain a clear distinction between skills and executable MCP capabilities.

Skills should contain writing expertise, creative frameworks, editorial instructions and discipline-specific workflows.

MCP tools should provide deterministic capabilities such as retrieving documents, searching project knowledge, managing approved files, retrieving character records, navigating manuscripts and collecting research.

The user's AI client should perform reasoning and creative generation wherever practical.

## **Implementation instructions**

Do not implement all of these features immediately.

Audit the existing repository to determine which of these capabilities are already partially implemented.

Update the architectural roadmap to ensure the MCP foundation and project configuration system can accommodate this broader vision without requiring a major rewrite later.

Prioritize:

* Project-level memory.  
* Safe document retrieval.  
* Manuscript navigation.  
* Configurable writing project types.  
* Existing Obsidian functionality.  
* Modular writing skills.  
* A shared local-first infrastructure.

Continue with the current implementation where it remains consistent with this direction.

Avoid premature abstraction and unnecessary complexity.

The goal is not to build another AI content generator. The goal is to build the most useful open-source toolkit possible for people who take writing seriously.

# **Everyday Writer — Editorial Philosophy and Persistent Memory**

I want to establish two foundational design principles for Everyday Writer: Socratic editorial assistance and writer-owned persistent memory.

These principles should inform the architecture, skills, MCP tools and Obsidian integration.

## **1\. Socratic editorial assistance**

Everyday Writer should not automatically default to criticism, recommendations, rewriting or content generation.

For creative and developmental work, its preferred approach should be asking thoughtful, context-specific questions that help writers discover their own solutions.

The objective is to improve the writer, not merely the manuscript.

A successful editorial interaction may conclude without the AI writing or rewriting a single sentence.

Develop editorial workflows that can:

* Identify tensions, ambiguities and contradictions.  
* Ask questions grounded in the writer's actual manuscript.  
* Explore the author's intentions before prescribing changes.  
* Challenge assumptions without imposing the AI's creative preferences.  
* Help writers discover their own solutions.  
* Distinguish deliberate artistic choices from unintended problems.  
* Preserve ambiguity when it serves a creative purpose.  
* Avoid overwhelming writers with excessive feedback.

Prefer a small number of meaningful questions over long lists of generic questions.

Questions should be grounded in the available project context, rather than relying exclusively on generic writing frameworks.

Do not turn every interaction into an interrogation. Adapt to the writer's needs and the nature of the task.

## **2\. Editorial modes**

Support distinct levels of editorial intervention:

* Socratic: ask questions to facilitate discovery.  
* Diagnostic: identify problems without prescribing solutions.  
* Advisory: explain problems and explore possible solutions.  
* Collaborative: work through revisions with the writer.  
* Direct: implement explicitly requested changes.

Use Socratic or diagnostic editing as the preferred default for creative and developmental work.

Allow direct intervention for proofreading, formatting, mechanical corrections and tasks where the writer explicitly requests implementation.

## **3\. Persistent memory**

Obsidian and local Markdown files should form a foundational persistence layer for Everyday Writer.

The user's AI provider should be interchangeable. Their accumulated intellectual and creative context should remain under their ownership.

Support three broad categories of memory:

**Writer memory**

Writing preferences, stylistic choices, voice profiles, creative philosophy and personal workflows.

**Project memory**

Manuscripts, characters, research, worldbuilding, arguments, chronology, source materials and established facts.

**Process memory**

Important editorial conversations, creative discoveries, answers to meaningful questions, accepted and rejected suggestions, creative decisions, unresolved problems and revision history.

Investigate how the existing Obsidian runtime can support these categories without unnecessary architectural complexity.

## **4\. Editorial conversations as knowledge**

An important outcome of a Socratic editorial conversation may be a creative realization rather than a revised passage.

Everyday Writer should be able to propose capturing important realizations in persistent project memory.

For example:

* A character's underlying motivation.  
* The central thematic question of a novel.  
* The actual thesis of an essay.  
* A previously unresolved contradiction.  
* A creative direction the author has deliberately rejected.

Distinguish author-confirmed decisions from AI-generated interpretations and tentative suggestions.

Do not silently establish new creative canon or automatically save every conversation.

Prioritize meaningful, concise, retrievable knowledge.

## **5\. Model independence and privacy**

Design the persistent memory layer independently of any particular AI provider.

Where technically supported, Everyday Writer should work with:

* Claude.  
* ChatGPT.  
* Codex.  
* Other compatible AI clients.  
* Locally hosted language models.

Avoid mandatory cloud storage, proprietary document formats and provider-specific memory systems.

Prefer local, portable, human-readable files.

Clearly document the distinction between local storage and the context transmitted to cloud-based AI applications.

## **6\. MCP implementation**

The MCP should provide the executable capabilities necessary to support these workflows, such as:

* Retrieving relevant project context.  
* Searching manuscripts and research.  
* Retrieving established creative decisions.  
* Finding unresolved editorial questions.  
* Proposing persistent memory updates.  
* Recording author-approved decisions.  
* Retrieving previous revision history.

The writing skills should provide the intellectual and editorial methodology.

Do not implement unnecessary AI inference inside the MCP server.

Reuse existing infrastructure wherever possible.

The fundamental principle is that Everyday Writer should help writers discover what they think, preserve what they discover and make that knowledge available throughout their creative lives.

Update the architectural roadmap and implementation decisions to reflect this philosophy.


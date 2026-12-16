# Everyday Writer local MCP preview

## Install the preview tarball

Download `everyday-writer-mcp.tgz` from the website’s **Get started** section. Alternatively, download the preview artifact from a successful [Local MCP checks run](https://github.com/Deupaxx/EveryDay-Writer/actions/workflows/mcp.yml) and substitute its versioned filename below. [Install from source](#set-up-from-this-checkout) if you already have the repository.

Use Node.js 20 or newer. In a folder where you want to keep the server, install the supplied tarball by its local path. For example, with the file in the current folder, run:

```sh
npm install --ignore-scripts ./everyday-writer-mcp.tgz
```

Configure your MCP client to launch Node over stdio with the absolute path to `node_modules/everyday-writer-mcp/mcp/stdio.mjs` as its sole argument. For Codex on Windows, run this from the installation folder:

```powershell
codex mcp add everyday-writer -- node (Resolve-Path .\node_modules\everyday-writer-mcp\mcp\stdio.mjs).Path
```

On macOS or Linux, use this command from the installation folder.

```sh
codex mcp add everyday-writer -- node "$PWD/node_modules/everyday-writer-mcp/mcp/stdio.mjs"
```

Reload the connection and ask to count the words in “A quiet morning.” The expected count is three. Add a workspace grant for chapter lookup or saves as described below.

Maintainers can run `npm run test:preview --prefix mcp` from the checkout. It builds the tarball in `dist/`, checks its file inventory, installs it in a temporary folder and exercises the installed server. Use `npm run pack:preview --prefix mcp` to build just the tarball.

## Experimental local workspace reading

Set `EW_WORKSPACE_READ` to the absolute path of a directory before starting the local stdio server to grant read-only access to its non-hidden Markdown files. Leave it unset to keep the original public-guidance-only server. Select the narrowest folder needed. A path supplied through a tool call cannot grant access. Retrieved content is sent to the AI client and may enter its model provider's context.

The optional `read_workspace_note` tool accepts a relative path and an offset in Unicode code points. Each page returns up to 6,000 code points and a continuation offset. `search_workspace_notes` returns up to 20 literal matches, reports when it stops at its traversal or result limit, and counts oversized and unreadable notes separately. Direct reads require UTF-8 files of at most 100,000 bytes.

Workspace tools require Python 3.10+ on the server machine. Set `EW_PYTHON` to the interpreter's absolute path if it is outside the server's PATH. The public guidance tools require only Node. Windows pins ordinary directories during each operation. POSIX systems open each component relative to its parent directory descriptor. Access rejects redirected paths. Select a project on a local filesystem that supports hard links.

Set `EW_WORKSPACE_WRITE=1` to also expose `create_workspace_folder`, `create_workspace_note`, and `edit_workspace_note`. The client should use them only on an explicit request. Edits take the version returned by a read and one unique passage to replace. A stale version requires a fresh read. The previous file is retained alongside the note under the recovery name returned in `previousFile`. These backups contain the full previous text and can be synced by the vault.

During an edit the note briefly moves to its recovery name. If the process stops then, the original can be recovered from `.ew-before-<identifier>-<original name>` in the same folder. If another editor saves to the vacated name first, its file wins and the recovery file preserves the earlier text. Check both versions before retrying. Use a disposable project for the first live Obsidian trial.

For “Where did I leave off?”, the read grant also exposes `resume_workspace_chapter`. It reads the story hub and its referenced chapter and optional note through the same workspace checks. The response includes the saved line, editorial question and up to 4,000 characters of excerpts. A client can call it directly in a fresh session.

For “Save my place in this chapter,” open **Save and resume a chapter** in the resource browser or select `chapter-checkpoint` in `get_writing_workflow`. The client verifies the stopping line, takes the open question from the writer, and saves both in the story hub when the workspace has a write grant.

If your client asks you to approve the workspace edit, a completed save requires that approval as well. In a session that cannot display the approval prompt, expect the proposed checkpoint in chat and the old checkpoint on disk. To apply the proposal, open an interactive session and approve the edit there.

### Browse chapter workflows

Open `ew://workflows/world-builder/index.md` and follow its chapter link, or read `ew://workflows/world-builder/chapter-resume.md` directly. Both resources contain public guidance and are available with the default configuration. Manuscripts and saved checkpoints stay in the selected workspace and are retrieved through its granted tools.

An MCP client can list and read these resources directly on Windows. For an optional Linux filesystem view, build MCPFS from its checkout and run its FUSE binary from the build directory. For example, with an existing empty mount directory and the Linux paths to both checkouts:

```bash
"$MCPFS_DIR/target/release/mcpfs-fusefs" mount stdio:// "$MOUNT_DIR" -- node "$EW_DIR/mcp/stdio.mjs"
```

From another shell, read `$MOUNT_DIR/resources/ew/workflows/world-builder/index.md` or run `"$MOUNT_DIR/search" --resources 'where did I leave off?'`. A mounted tool uses the grants configured on its MCP server. [MCPFS build and mount instructions](https://github.com/openai/mcpfs#mount-with-fuse)

For a packaged installation, substitute the absolute path to `node_modules/everyday-writer-mcp/mcp/stdio.mjs` for the checkout entry point in the mount command. Set `EW_WORKSPACE_READ` to the story folder in the environment of the mount process. With a saved checkpoint in that folder, run `"$MOUNT_DIR/tools/resume_workspace_chapter" '{}'` to retrieve its passage and question. Unmount with `fusermount3 -u "$MOUNT_DIR"` when finished.

Ask the preview “Count the words and characters in this paragraph” or “Show me the blank voice profile worksheet.” The worksheet is also available in the client's MCP resource browser as **Blank writer voice profile**. It is the empty template shipped with Everyday Writer. Your completed profile stays in your writing environment.

For illustration planning, ask “Use Everyday Writer's illustration guidance to suggest visual metaphors for this essay.” The client can use the returned Write Path Illustrator guidance to prepare a shot list or image prompt. The MCP does not call an image generator. Image generation, where available, is handled by the user's AI client and its own terms.

For writing, ask naturally for help with a newsletter, Substack Note, X post, LinkedIn article, outline, script, fiction, website or sales copy, voice profile, world-building, or writing audit. The server describes when the client should retrieve the matching Everyday Writer workflow and its core rules.

Clients that display MCP prompts can also show shortcuts such as `substack-notes`, `tweets`, `outline`, and `newsletter-creative`. Claude Code documents these as `/servername:promptname` commands. The precise command and visibility depend on the client. Automatic selection depends on the client and model and still needs an end-to-end behavior test.

With workspace access disabled, the server supplies public guidance. With a read grant, notes in the selected folder can be retrieved, including profiles stored there. If your client cannot access it, provide the relevant voice context or follow the onboarding guidance.

The server runs on your computer and requires no account or API key. Your AI application sets its own subscription, usage and data-handling terms. You can try the workspace tools against a disposable Obsidian project folder. [Skill installation guide](https://github.com/Deupaxx/EveryDay-Writer/blob/main/docs/distribution.md)

## Set up from this checkout

This developer preview needs Node.js 20 or newer and the complete Everyday Writer checkout. From the repository root, install the locked dependencies and check the connection:

```sh
npm ci --prefix mcp --ignore-scripts
npm test --prefix mcp
```

In a client that can launch a local MCP server, select **stdio**. Set the command to the full path to your Node executable. Add **one argument**, the absolute path to `mcp/stdio.mjs` in this checkout. A path containing spaces is still one argument. In Codex CLI you can register it from the repository root with:

```powershell
codex mcp add everyday-writer -- node (Resolve-Path .\mcp\stdio.mjs).Path
```

Restart the client or reload its MCP connections and look for `document_statistics`. Try it with “A quiet morning.” The expected result is three words and 16 characters, including spaces and the period. The template has the fixed URI `ew://guides/voice-profile-template`. Resource presentation varies by client.

## Limits and troubleshooting

- The tool counts the exact text supplied, including Markdown punctuation, frontmatter and line endings. Words follow English-locale word segmentation. Characters are Unicode code points. Spaces and line endings count. These are source-text counts for comparing drafts.
- Inputs default to a limit of 50,000 UTF-16 code units. To lower it, set `EW_MAX_TEXT_LENGTH` in the client's server environment to an integer from 1 to 50000. Invalid settings stop startup. Split long manuscripts into sections before counting.
- If the client reports a startup error, check `node --version`, repeat the dependency install above, and confirm that the checkout still contains `core/voice-profile-template.md`. If a desktop client cannot locate Node, enter its absolute executable path.
- Launch Node directly through the client. Starting the script in a terminal waits for protocol input. The server prints no startup banner, can save submitted text locally when write access is enabled, and makes no network requests.
- To remove this preview from Codex, run `codex mcp remove everyday-writer`. Other clients can remove the connection from their MCP settings.

Sources, observed host behavior and release checks are in the [development record](https://github.com/Deupaxx/EveryDay-Writer/blob/main/docs/development-2.0.md).

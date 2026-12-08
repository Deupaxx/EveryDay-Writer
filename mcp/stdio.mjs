#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer, readTextLimit } from './server.mjs';
import { writingFilesToLoad } from './writing-workflows.mjs';
import { openWorkspace } from './local-workspace.mjs';

const maxTextLength = readTextLimit(process.env.EW_MAX_TEXT_LENGTH);
// Read only the public assets shipped with the server.
const voiceTemplate = await readFile(new URL('../core/voice-profile-template.md', import.meta.url), 'utf8');
const illustrationGuide = await readFile(new URL('./illustration-guide.md', import.meta.url), 'utf8');
const writingFiles = Object.fromEntries(await Promise.all(writingFilesToLoad.map(async file => [
  file,
  await readFile(new URL('../' + file, import.meta.url), 'utf8')
])));
const workspace = openWorkspace(process.env.EW_WORKSPACE_READ);
if (process.env.EW_WORKSPACE_WRITE && process.env.EW_WORKSPACE_WRITE !== '1') {
  throw new Error('EW_WORKSPACE_WRITE must be 1 or unset.');
}
if (process.env.EW_WORKSPACE_WRITE === '1' && !workspace) {
  throw new Error('EW_WORKSPACE_WRITE requires EW_WORKSPACE_READ.');
}
const workspaceWrite = process.env.EW_WORKSPACE_WRITE === '1';
serveStdio(() => createServer({ voiceTemplate, illustrationGuide, writingFiles, maxTextLength, workspace, workspaceWrite }));

import { readFile } from 'node:fs/promises';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer, readTextLimit } from './server.mjs';

const maxTextLength = readTextLimit(process.env.EW_MAX_TEXT_LENGTH);
// Read exactly one public asset shipped in the checkout, independent of the client's cwd.
const voiceTemplate = await readFile(new URL('../core/voice-profile-template.md', import.meta.url), 'utf8');
serveStdio(() => createServer({ voiceTemplate, maxTextLength }));

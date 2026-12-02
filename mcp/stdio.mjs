import { readFile } from 'node:fs/promises';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer, readTextLimit } from './server.mjs';

const maxTextLength = readTextLimit(process.env.EW_MAX_TEXT_LENGTH);
// Read only the public assets shipped with the server.
const voiceTemplate = await readFile(new URL('../core/voice-profile-template.md', import.meta.url), 'utf8');
const illustrationGuide = await readFile(new URL('./illustration-guide.md', import.meta.url), 'utf8');
const files = [
  'core/runtime-contract.md',
  'core/anti-ai-rules.md',
  'core/ai_slop_commandments.md',
  'core/voice-profile.md',
  'onboarding/ONBOARDING.md',
  'skills/substack-notes/SKILL.md',
  'skills/tweets/SKILL.md'
];
const writingFiles = Object.fromEntries(await Promise.all(files.map(async file => [
  file,
  await readFile(new URL('../' + file, import.meta.url), 'utf8')
])));
serveStdio(() => createServer({ voiceTemplate, illustrationGuide, writingFiles, maxTextLength }));

import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';

const textLimit = 50_000;
const wordSegmenter = new Intl.Segmenter('en', { granularity: 'word' });

export function readTextLimit(value) {
  if (value === undefined) return textLimit;
  if (!/^[1-9]\d{0,4}$/.test(value) || Number(value) > textLimit) {
    throw new Error('EW_MAX_TEXT_LENGTH must be an integer from 1 through 50000.');
  }
  return Number(value);
}

export function createServer({ voiceTemplate, maxTextLength = textLimit }) {
  const server = new McpServer({ name: 'everyday-writer', version: '0.1.0-dev.0' });

  server.registerTool('document_statistics', {
    title: 'Count words and characters',
    description: 'Count the supplied text, including any Markdown source. Counts word-like segments using English segmentation and characters as Unicode code points.',
    inputSchema: z.strictObject({ text: z.string().max(maxTextLength) }),
    outputSchema: z.object({
      words: z.int().nonnegative(),
      characters: z.int().nonnegative()
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ text }) => {
    let words = 0;
    for (const segment of wordSegmenter.segment(text)) {
      if (segment.isWordLike) words++;
    }
    const counts = { words, characters: Array.from(text).length };
    return {
      structuredContent: counts,
      content: [{ type: 'text', text: JSON.stringify(counts) }]
    };
  });

  server.registerTool('get_voice_profile_template', {
    title: 'Get the blank voice profile',
    description: 'Read Everyday Writer’s public blank voice profile worksheet. This does not access a personal voice profile.',
    inputSchema: z.strictObject({}),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async () => ({
    content: [{ type: 'text', text: voiceTemplate }]
  }));

  server.registerResource('voice-profile-template', 'ew://guides/voice-profile-template', {
    title: 'Blank writer voice profile',
    description: 'The public Everyday Writer worksheet for describing a writing voice.',
    mimeType: 'text/markdown'
  }, async uri => ({
    contents: [{ uri: uri.href, mimeType: 'text/markdown', text: voiceTemplate }]
  }));
  return server;
}

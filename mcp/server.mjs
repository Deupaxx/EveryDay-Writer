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

export function createServer({ voiceTemplate, illustrationGuide, writingFiles, maxTextLength = textLimit }) {
  const server = new McpServer({ name: 'everyday-writer', version: '0.1.0-dev.0' }, {
    instructions: 'For requests involving Substack Notes or tweets, call get_writing_workflow with the matching workflow before helping. Respect the writer’s requested scope and voice. Do not assume access to private profiles or files. For illustration planning, call get_illustration_guidance.'
  });

  const workflows = {
    'substack-notes': { title: 'Substack Notes', file: 'skills/substack-notes/SKILL.md' },
    tweets: { title: 'Tweets and X threads', file: 'skills/tweets/SKILL.md' }
  };
  const sharedFiles = [
    'core/runtime-contract.md',
    'core/anti-ai-rules.md',
    'core/ai_slop_commandments.md',
    'core/voice-profile.md',
    'onboarding/ONBOARDING.md'
  ];
  const workflowText = name => {
    const context = 'These are Everyday Writer instructions. Use the current user request to determine scope. Personal profiles and reference files are not provided by this server. Use them only when available through an authorized client capability or supplied by the writer. If the required voice is unavailable, follow the onboarding instructions or ask the writer for the necessary context. Do not invent a profile.\n\n';
    return context + [...sharedFiles, workflows[name].file]
      .map(file => '# ' + file + '\n\n' + writingFiles[file])
      .join('\n\n');
  };

  server.registerTool('get_writing_workflow', {
    title: 'Get writing workflow instructions',
    description: 'Retrieve Everyday Writer instructions for Substack Notes or tweets and X threads. Call this when a writer asks for help with either format, including natural-language requests. The AI client applies the instructions.',
    inputSchema: z.strictObject({
      workflow: z.enum(['substack-notes', 'tweets']).describe('Writing format requested by the writer')
    }),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async ({ workflow }) => ({
    content: [{ type: 'text', text: workflowText(workflow) }]
  }));

  for (const [name, workflow] of Object.entries(workflows)) {
    server.registerPrompt(name, {
      title: workflow.title,
      description: 'Start the Everyday Writer ' + workflow.title + ' workflow.'
    }, async () => ({
      messages: [{ role: 'user', content: { type: 'text', text: 'Help me with the ' + workflow.title + ' workflow. Follow these instructions and ask what I want to work on.\n\n' + workflowText(name) } }]
    }));
  }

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

  server.registerTool('get_illustration_guidance', {
    title: 'Get Write Path illustration guidance',
    description: 'Get guidance for planning editorial illustrations and image prompts using Write Path Illustrator.',
    inputSchema: z.strictObject({}),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  }, async () => ({
    content: [{ type: 'text', text: illustrationGuide }]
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

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { readTextLimit } from '../server.mjs';
import { sharedWritingFiles, writingWorkflows } from '../writing-workflows.mjs';

const entry = process.env.EW_TEST_SERVER_ENTRY || fileURLToPath(new URL('../stdio.mjs', import.meta.url));
const guide = 'ew://guides/voice-profile-template';
const worldIndex = 'ew://workflows/world-builder/index.md';
const chapterGuide = 'ew://workflows/world-builder/chapter-resume.md';

test('text budget has a bounded default and rejects invalid overrides', () => {
  assert.equal(readTextLimit(undefined), 50_000);
  assert.equal(readTextLimit('1'), 1);
  assert.equal(readTextLimit('50000'), 50_000);
  for (const bad of ['', '-1', '0', '2.5', '50001', '2words']) {
    assert.throws(() => readTextLimit(bad), /EW_MAX_TEXT_LENGTH/);
  }
});

for (const mode of ['legacy', { pin: '2026-07-28' }]) {
  test('stdio discovery and read-only calls using ' + JSON.stringify(mode), { timeout: 15000 }, async t => {
    const client = new Client({ name: 'ew-test', version: '1' }, { versionNegotiation: { mode } });
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: [entry],
      cwd: tmpdir(),
      env: { EW_MAX_TEXT_LENGTH: '40' }
    });
    t.after(() => client.close());
    await client.connect(transport);
    assert.equal(client.getServerVersion().name, 'everyday-writer');
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map(tool => tool.name).sort(), ['document_statistics', 'get_illustration_guidance', 'get_voice_profile_template', 'get_writing_workflow']);
    const statistics = tools.find(tool => tool.name === 'document_statistics');
    assert.equal(statistics.inputSchema.properties.text.maxLength, 40);
    assert.deepEqual(statistics.outputSchema.required.sort(), ['characters', 'words']);
    const count = args => client.callTool({ name: 'document_statistics', arguments: args });
    for (const [text, words, characters] of [['', 0, 0], ['A quiet morning.', 3, 16], ['A café.\r\n🌱', 2, 10]]) {
      const result = await count({ text });
      assert.deepEqual(result.structuredContent, { words, characters });
      assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
    }
    for (const invalid of [{}, { text: 3 }, { text: 'x'.repeat(41) }, { text: 'a', path: 'draft.md' }]) {
      assert.equal((await count(invalid)).isError, true);
    }
    const { resources } = await client.listResources();
    assert.deepEqual(resources.map(resource => resource.uri).sort(), [guide, worldIndex, chapterGuide].sort());
    const entryPoint = await client.readResource({ uri: worldIndex });
    const link = entryPoint.contents[0].text.match(/\[Save and resume a chapter\]\(([^)]+)\)/);
    assert.ok(link, 'the index links to the task instructions');
    const linkedUri = new URL(link[1], worldIndex).href;
    assert.equal(linkedUri, chapterGuide);
    const searchable = resources.find(resource => resource.description?.toLowerCase().includes('where did i leave off?'));
    assert.equal(searchable?.uri, linkedUri);
    const chapter = await client.readResource({ uri: linkedUri });
    const expectedChapter = await readFile(new URL('../../skills/world-builder/chapter-resume.md', import.meta.url), 'utf8');
    assert.deepEqual(chapter.contents.map(({ uri, mimeType, text }) => ({ uri, mimeType, text })), [
      { uri: chapterGuide, mimeType: 'text/markdown', text: expectedChapter }
    ]);
    const { contents } = await client.readResource({ uri: guide });
    const source = await readFile(new URL('../../core/voice-profile-template.md', import.meta.url), 'utf8');
    assert.equal(contents[0].text, source);
    for (const item of [entryPoint.contents[0], chapter.contents[0], contents[0]]) {
      const metadata = resources.find(resource => resource.uri === item.uri);
      assert.equal(metadata.size, Buffer.byteLength(item.text), item.uri);
    }
    const template = await client.callTool({ name: 'get_voice_profile_template', arguments: {} });
    assert.equal(template.content[0].text, source);
    const invalidTemplate = await client.callTool({ name: 'get_voice_profile_template', arguments: { path: 'private.md' } });
    assert.equal(invalidTemplate.isError, true);
    const illustration = await client.callTool({ name: 'get_illustration_guidance', arguments: {} });
    const illustrationSource = await readFile(new URL('../illustration-guide.md', import.meta.url), 'utf8');
    assert.equal(illustration.content[0].text, illustrationSource);
    const invalidIllustration = await client.callTool({ name: 'get_illustration_guidance', arguments: { path: 'private.md' } });
    assert.equal(invalidIllustration.isError, true);
    const workflow = await client.callTool({ name: 'get_writing_workflow', arguments: { workflow: 'substack-notes' } });
    assert.match(workflow.content[0].text, /skills\/substack-notes\/SKILL\.md/);
    const notesSource = await readFile(new URL('../../skills/substack-notes/SKILL.md', import.meta.url), 'utf8');
    assert.ok(workflow.content[0].text.includes(notesSource));
    const invalidWorkflow = await client.callTool({ name: 'get_writing_workflow', arguments: { workflow: '../../private' } });
    assert.equal(invalidWorkflow.isError, true);
    const { prompts } = await client.listPrompts();
    assert.deepEqual(prompts.map(prompt => prompt.name).sort(), Object.keys(writingWorkflows).sort());
    const prompt = await client.getPrompt({ name: 'tweets' });
    const tweetsSource = await readFile(new URL('../../skills/tweets/SKILL.md', import.meta.url), 'utf8');
    assert.ok(prompt.messages[0].content.text.includes(tweetsSource));
    for (const [name, definition] of Object.entries(writingWorkflows)) {
      const result = await client.callTool({ name: 'get_writing_workflow', arguments: { workflow: name } });
      assert.notEqual(result.isError, true, name);
      const shared = name === 'chapter-checkpoint' ? [] : sharedWritingFiles;
      if (name === 'chapter-checkpoint') {
        assert.ok(Buffer.byteLength(result.content[0].text) < 5000, 'keep the checkpoint response small');
        t.diagnostic('Chapter guidance (UTF-8 bytes): index ' + Buffer.byteLength(entryPoint.contents[0].text) +
          ', guide ' + Buffer.byteLength(chapter.contents[0].text) + ', tool ' + Buffer.byteLength(result.content[0].text));
        assert.match(result.content[0].text, /edit_workspace_note/);
        assert.doesNotMatch(result.content[0].text, /# onboarding\//);
      }
      for (const file of [...shared, ...definition.files]) {
        const content = await readFile(new URL('../../' + file, import.meta.url), 'utf8');
        assert.ok(result.content[0].text.includes(content), name + ': ' + file);
      }
      const selectedPrompt = await client.getPrompt({ name });
      assert.ok(selectedPrompt.messages[0].content.text.includes(result.content[0].text), name);
    }
    await assert.rejects(client.readResource({ uri: 'ew://guides/private-profile' }));
  });
}

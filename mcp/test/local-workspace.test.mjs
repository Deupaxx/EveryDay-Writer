import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const entry = process.env.EW_TEST_SERVER_ENTRY || fileURLToPath(new URL('../stdio.mjs', import.meta.url));

test('a fresh read-only session recovers the saved chapter question', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-cold-resume-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  async function connect(env) {
    const client = new Client({ name: 'story-test', version: '1' });
    await client.connect(new StdioClientTransport({
      command: process.execPath, args: [entry], env: { EW_WORKSPACE_READ: root, ...env }
    }));
    return client;
  }
  const writer = await connect({ EW_WORKSPACE_WRITE: '1' });
  const anchor = 'Mara opened the letter.';
  const question = 'Does Mara already know who sent it?';
  try {
    const call = async (name, args) => {
      const result = await writer.callTool({ name, arguments: args });
      assert.notEqual(result.isError, true, result.content[0]?.text);
    };
    await call('create_workspace_folder', { id: 'Manuscript' });
    await call('create_workspace_note', { id: 'Manuscript/Chapter One.md', content: 'Yesterday ' + anchor + '\r\n' + anchor });
    await call('create_workspace_note', { id: 'Manuscript/00 - Story Hub.md', content:
      '## Resume\n- Chapter: "Chapter One.md"\n- Anchor: "' + anchor + '"\n- Question: "' + question + '"' });
    const id = 'Manuscript/00 - Story Hub.md';
    const read = await writer.callTool({ name: 'read_workspace_note', arguments: { id } });
    const { version } = JSON.parse(read.content[0].text);
    await call('edit_workspace_note', { id, version, oldText: question, newText: 'Who sealed the envelope?' });
  } finally {
    await writer.close();
  }
  const lookup = { name: 'resume_workspace_chapter', arguments: { folder: 'Manuscript' } };
  const reader = await connect({});
  let direct;
  try {
    const result = await reader.callTool(lookup);
    assert.notEqual(result.isError, true, result.content[0]?.text);
    direct = result.content[0].text;
    const saved = JSON.parse(direct);
    assert.equal(saved.chapter, 'Chapter One.md');
    assert.equal(saved.anchor, anchor);
    assert.equal(saved.question, 'Who sealed the envelope?');
    assert.ok(saved.excerpt.includes(anchor));
  } finally {
    await reader.close();
  }
  const browser = await connect({});
  try {
    const listed = (await browser.listResources()).resources.map(resource => resource.uri);
    assert.deepEqual(listed.sort(), [
      'ew://guides/voice-profile-template',
      'ew://workflows/world-builder/chapter-resume.md',
      'ew://workflows/world-builder/index.md'
    ]);
    await assert.rejects(browser.readResource({ uri: 'ew://workflows/world-builder/Manuscript/Chapter%20One.md' }));
    const guide = await browser.readResource({ uri: 'ew://workflows/world-builder/chapter-resume.md' });
    assert.ok(guide.contents[0].text.includes(lookup.name));
    const afterGuide = await browser.callTool(lookup);
    assert.equal(afterGuide.content[0].text, direct);
    t.diagnostic('Both sessions recovered the same ' + Buffer.byteLength(direct) + '-byte checkpoint response.');
  } finally {
    await browser.close();
  }
});

test('opt-in workspace reads and searches stay within the configured folder', { timeout: 15000 }, async t => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-workspace-test-'));
  t.after(() => fs.rmSync(parent, { recursive: true, force: true }));
  const root = path.join(parent, 'Writing Folder');
  fs.mkdirSync(root);
  fs.mkdirSync(path.join(root, 'Drafts'));
  fs.writeFileSync(path.join(root, 'Drafts', 'Chapter One.md'), 'A lantern glowed beside the river.');
  fs.writeFileSync(path.join(root, 'large.md'), 'x'.repeat(100001));
  const longNote = 'a'.repeat(5999) + '🌱' + 'b'.repeat(500);
  fs.writeFileSync(path.join(root, 'long.md'), longNote);
  fs.writeFileSync(path.join(root, 'bad-encoding.md'), Buffer.from([0xff, 0xff]));
  fs.writeFileSync(path.join(parent, 'private.md'), 'PRIVATE SECRET');
  try { fs.symlinkSync(path.join(parent, 'private.md'), path.join(root, 'link.md'), 'file'); } catch (error) {
    if (!['EPERM', 'EACCES', 'ENOSYS'].includes(error.code)) throw error;
  }
  const client = new Client({ name: 'workspace-test', version: '1' });
  const transport = new StdioClientTransport({ command: process.execPath, args: [entry], env: { EW_WORKSPACE_READ: root } });
  t.after(() => client.close());
  await client.connect(transport);
  const names = (await client.listTools()).tools.map(tool => tool.name);
  assert(names.includes('read_workspace_note'));
  assert(names.includes('search_workspace_notes'));
  assert(!names.includes('create_workspace_note'));
  assert(!names.includes('create_workspace_folder'));
  assert(!names.includes('edit_workspace_note'));
  const call = (name, args) => client.callTool({ name, arguments: args });
  const read = await call('read_workspace_note', { id: 'Drafts/Chapter One.md' });
  assert.match(JSON.parse(read.content[0].text).text, /lantern/);
  const page = JSON.parse((await call('read_workspace_note', { id: 'long.md' })).content[0].text);
  assert.equal(Array.from(page.text).length, 6000);
  assert.ok(page.text.endsWith('🌱'));
  assert.equal(page.nextOffset, 6000);
  const lastPage = JSON.parse((await call('read_workspace_note', { id: 'long.md', offset: page.nextOffset })).content[0].text);
  assert.equal(lastPage.text.length, 500);
  assert.equal(lastPage.nextOffset, null);
  assert.equal(page.text + lastPage.text, longNote);
  const search = JSON.parse((await call('search_workspace_notes', { query: 'lantern' })).content[0].text);
  assert.equal(search.matches[0].id, 'Drafts/Chapter One.md');
  assert.equal(search.skippedOversized, 1);
  assert.equal(search.skippedUnreadable, 1);
  for (const id of ['../private.md', 'link.md', 'large.md', '.obsidian/config.md', 'Drafts /Chapter One.md', 'file.md:secret.md', path.join(parent, 'private.md')]) {
    assert.equal((await call('read_workspace_note', { id })).isError, true, id);
  }
  assert.equal(fs.readFileSync(path.join(parent, 'private.md'), 'utf8'), 'PRIVATE SECRET');
  fs.renameSync(root, path.join(parent, 'original'));
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, 'replacement.md'), 'Unexpected replacement');
  assert.equal((await call('read_workspace_note', { id: 'replacement.md' })).isError, true);
  assert.equal((await call('search_workspace_notes', { query: 'replacement' })).isError, true);
});

test('separate write grant creates notes without replacing existing files', { timeout: 15000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-write-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'Drafts'));
  const client = new Client({ name: 'write-test', version: '1' });
  const transport = new StdioClientTransport({
    command: process.execPath, args: [entry], env: { EW_WORKSPACE_READ: root, EW_WORKSPACE_WRITE: '1' }
  });
  t.after(() => client.close());
  await client.connect(transport);
  const create = (id, content) => client.callTool({ name: 'create_workspace_note', arguments: { id, content } });
  const folder = id => client.callTool({ name: 'create_workspace_folder', arguments: { id } });
  assert.notEqual((await folder('Characters')).isError, true);
  assert.notEqual((await create('Characters/Fictional Writer.md', '# Fictional Writer\n')).isError, true);
  assert.equal((await folder('Characters')).isError, true);
  assert.equal((await folder('../outside')).isError, true);
  assert.equal((await folder('Missing/Child')).isError, true);
  const results = await Promise.all([create('Drafts/New note.md', 'first'), create('Drafts/New note.md', 'second')]);
  assert.equal(results.filter(result => !result.isError).length, 1);
  const contents = fs.readFileSync(path.join(root, 'Drafts', 'New note.md'), 'utf8');
  assert(['first', 'second'].includes(contents));
  assert.equal((await create('Drafts/New note.md', 'replacement')).isError, true);
  assert.equal(fs.readFileSync(path.join(root, 'Drafts', 'New note.md'), 'utf8'), contents);
  assert.equal((await create('../outside.md', 'outside')).isError, true);
  assert.equal((await create('Missing/note.md', 'missing parent')).isError, true);
  assert.equal((await create('Drafts/Oversized.md', '🌱'.repeat(20000) + '界'.repeat(10000))).isError, true);
  assert.deepEqual(fs.readdirSync(path.join(root, 'Drafts')), ['New note.md']);
  const id = 'Characters/Fictional Writer.md';
  const target = path.join(root, id);
  const readVersion = async () => JSON.parse((await client.callTool({
    name: 'read_workspace_note', arguments: { id }
  })).content[0].text).version;
  const edit = (version, oldText, newText) => client.callTool({
    name: 'edit_workspace_note', arguments: { id, version, oldText, newText }
  });
  const first = await readVersion();
  const changed = '---\r\nstatus: draft\r\n---\r\n# Fictional Writer\r\n[[Home]]\r\n';
  fs.writeFileSync(target, changed);
  assert.equal((await edit(first, 'Writer', 'Author')).isError, true);
  assert.equal(fs.readFileSync(target, 'utf8'), changed);
  const version = await readVersion();
  const competing = await Promise.all([edit(version, 'Writer', 'Author'), edit(version, 'Writer', 'Novelist')]);
  const winners = competing.filter(result => !result.isError);
  assert.equal(winners.length, 1);
  const { previousFile } = JSON.parse(winners[0].content[0].text);
  assert.equal(fs.readFileSync(path.join(root, previousFile), 'utf8'), changed);
  assert.match(fs.readFileSync(target, 'utf8'), /^---\r\nstatus: draft\r\n---\r\n# Fictional (Author|Novelist)\r\n\[\[Home\]\]\r\n$/);
});

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const entry = fileURLToPath(new URL('../stdio.mjs', import.meta.url));

test('opt-in workspace reads and searches stay within the configured folder', { timeout: 15000 }, async t => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-workspace-test-'));
  t.after(() => fs.rmSync(parent, { recursive: true, force: true }));
  const root = path.join(parent, 'Writing Folder');
  fs.mkdirSync(root);
  fs.mkdirSync(path.join(root, 'Drafts'));
  fs.writeFileSync(path.join(root, 'Drafts', 'Chapter One.md'), 'A lantern glowed beside the river.');
  fs.writeFileSync(path.join(root, 'large.md'), 'x'.repeat(100001));
  fs.writeFileSync(path.join(root, 'long.md'), 'a'.repeat(6500));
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
  const call = (name, args) => client.callTool({ name, arguments: args });
  const read = await call('read_workspace_note', { id: 'Drafts/Chapter One.md' });
  assert.match(JSON.parse(read.content[0].text).text, /lantern/);
  const page = JSON.parse((await call('read_workspace_note', { id: 'long.md' })).content[0].text);
  assert.equal(page.text.length, 6000);
  assert.equal(page.nextOffset, 6000);
  const lastPage = JSON.parse((await call('read_workspace_note', { id: 'long.md', offset: page.nextOffset })).content[0].text);
  assert.equal(lastPage.text.length, 500);
  assert.equal(lastPage.nextOffset, null);
  const search = JSON.parse((await call('search_workspace_notes', { query: 'lantern' })).content[0].text);
  assert.equal(search.matches[0].id, 'Drafts/Chapter One.md');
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

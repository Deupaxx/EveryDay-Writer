'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ew-resume-'));
const script = path.resolve(__dirname, '../skills/world-builder/scripts/resume-chapter.js');
const hub = path.join(dir, '00 - Story Hub.md');
const chapter = path.join(dir, 'Chapter One.md');
const note = path.join(dir, 'Notes.md');
const outside = path.join(os.tmpdir(), 'ew-outside-' + path.basename(dir) + '.md');
const save = (anchor, question, notePath = 'Notes.md') => {
  fs.writeFileSync(hub, '# Story\n\n## Resume\n\n' +
    '- Chapter: "Chapter One.md"\n' +
    '- Anchor: ' + JSON.stringify(anchor) + '\n' +
    '- Question: ' + JSON.stringify(question) + '\n' +
    '- Note: ' + JSON.stringify(notePath) + '\n' +
    '- Heading: "Facts"\n\n## Other\nKeep this.\n');
};
const run = () => spawnSync(process.execPath, [script, dir], { encoding: 'utf8' });
try {
  fs.writeFileSync(chapter, 'First stop.\n' + 'a'.repeat(5000) + '\nSecond stop.\n' + 'b'.repeat(5000));
  fs.writeFileSync(note, '# Facts\n' + 'c'.repeat(4000));
  fs.writeFileSync(outside, '# Facts\nOutside private text');
  save('First stop.', 'First question?');
  save('Second stop.', 'Second question?');
  const before = [hub, chapter, note].map(file => fs.readFileSync(file, 'utf8'));
  let result = run();
  assert.strictEqual(result.status, 0, result.stderr);
  const data = JSON.parse(result.stdout);
  assert.strictEqual(data.question, 'Second question?');
  assert(data.excerpt.includes('Second stop.'));
  assert(data.excerpt.length + data.note.excerpt.length <= 4000);
  assert.deepStrictEqual([hub, chapter, note].map(file => fs.readFileSync(file, 'utf8')), before);
  save('Missing.', 'Question?');
  assert.match(run().stderr, /anchor is missing/);
  fs.appendFileSync(chapter, '\nSecond stop.');
  save('Second stop.', 'Question?');
  assert.match(run().stderr, /more than once/);
  save('First stop.', 'Question?', '../' + path.basename(outside));
  result = run();
  assert.strictEqual(result.status, 0);
  assert.match(JSON.parse(result.stdout).noteWarning, /inside the story folder/);
  console.log('Chapter resume checks passed.');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(outside, { force: true });
}

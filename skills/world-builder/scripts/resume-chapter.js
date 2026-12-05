#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

function fail(message) {
  throw new Error(message);
}

function inside(root, target) {
  const relative = path.relative(root, target);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

function readMarkdown(root, name) {
  if (typeof name !== 'string' || !name || path.isAbsolute(name) || !/\.md$/i.test(name)) {
    fail('Use a project-relative Markdown path.');
  }
  let resolved;
  try {
    resolved = fs.realpathSync(path.resolve(root, name));
  } catch {
    fail('File is missing: ' + name + '. Update the saved path.');
  }
  if (!inside(root, resolved)) fail('The saved path must stay inside the story folder: ' + name);
  return fs.readFileSync(resolved, 'utf8');
}

function resumeChapter(readNote) {
  const hub = readNote('00 - Story Hub.md');
  const sections = [...hub.matchAll(/^## Resume\s*\r?$/gm)];
  if (sections.length !== 1) fail('Add exactly one Resume section to the story hub by saving your place.');
  const start = sections[0].index + sections[0][0].length;
  const rest = hub.slice(start);
  const end = rest.search(/^##\s+/m);
  const section = end < 0 ? rest : rest.slice(0, end);
  const fields = {};
  for (const line of section.split(/\r?\n/)) {
    const match = /^- (Chapter|Anchor|Question|Note|Heading): (.+)$/.exec(line);
    if (!match) continue;
    if (Object.prototype.hasOwnProperty.call(fields, match[1])) fail('Duplicate Resume field: ' + match[1]);
    try { fields[match[1]] = JSON.parse(match[2]); } catch { fail('Invalid JSON string in Resume field: ' + match[1]); }
    if (typeof fields[match[1]] !== 'string' || !fields[match[1]].trim()) fail('Empty or invalid Resume field: ' + match[1]);
  }
  if (!fields.Chapter || !fields.Anchor || !fields.Question) fail('Resume needs Chapter, Anchor and Question. Save your place again.');
  if (/[\r\n]/.test(fields.Anchor) || fields.Anchor.length > 300) fail('The anchor must be a single line of at most 300 characters. Save your place again.');
  const chapter = readNote(fields.Chapter);
  const lines = chapter.split('\n');
  let first = -1;
  let offset = 0;
  for (const line of lines) {
    if (line.replace(/\r$/, '') === fields.Anchor) {
      if (first >= 0) fail('The saved anchor occurs more than once. Save a unique line.');
      first = offset;
    }
    offset += line.length + 1;
  }
  if (first < 0) fail('The saved anchor is missing. Save your current place again.');
  const from = Math.max(0, first - 1200);
  const excerpt = chapter.slice(from, Math.min(chapter.length, first + fields.Anchor.length + 1200)).slice(0, 3000);
  const result = { chapter: fields.Chapter, anchor: fields.Anchor, question: fields.Question, excerpt };
  if (fields.Note || fields.Heading) {
    try {
      if (!fields.Note || !fields.Heading) fail('Both Note and Heading are required.');
      const note = readNote(fields.Note);
      const lines = note.split(/\r?\n/);
      const positions = [];
      lines.forEach((line, index) => {
        const match = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
        if (match && match[2] === fields.Heading) positions.push({ index, level: match[1].length });
      });
      if (positions.length !== 1) fail('The saved note heading is missing or ambiguous.');
      const { index, level } = positions[0];
      let last = index + 1;
      while (last < lines.length) {
        const heading = /^(#{1,6})\s+/.exec(lines[last]);
        if (heading && heading[1].length <= level) break;
        last++;
      }
      result.note = { path: fields.Note, heading: fields.Heading, excerpt: lines.slice(index, last).join('\n').slice(0, 4000 - excerpt.length) };
    } catch (error) {
      result.noteWarning = error.message;
    }
  }
  return result;
}

module.exports = { resumeChapter };

if (require.main === module) {
  try {
    if (!process.argv[2]) fail('Provide the story folder path.');
    const root = fs.realpathSync(process.argv[2]);
    console.log(JSON.stringify(resumeChapter(name => readMarkdown(root, name)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

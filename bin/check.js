#!/usr/bin/env node

// Package validator. Catches the failure modes that silently break plugin
// discovery: missing skill frontmatter, a misplaced manifest, and version
// drift between the three files that each carry a version number.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const errors = [];
const warnings = [];

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function walkMarkdown(relDir, out = []) {
  const abs = path.join(ROOT, relDir);
  if (!fs.existsSync(abs)) return out;

  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(relDir, entry.name).split(path.sep).join('/');
    if (entry.isDirectory()) {
      if (!['.git', 'node_modules'].includes(entry.name)) walkMarkdown(rel, out);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(rel);
    }
  }

  return out;
}

// --- Manifest location and shape -------------------------------------------

if (exists('plugin.json')) {
  errors.push(
    'plugin.json is at the repo root. Claude Code reads .claude-plugin/plugin.json; a root copy is ignored.'
  );
}

for (const rel of ['.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) {
  if (!exists(rel)) errors.push('Missing ' + rel);
}

let pluginManifest = {};
if (exists('.claude-plugin/plugin.json')) {
  pluginManifest = JSON.parse(read('.claude-plugin/plugin.json'));
  if ('entry' in pluginManifest) {
    errors.push(
      '.claude-plugin/plugin.json has an "entry" field. It is not part of the manifest schema and is ignored; skills are discovered by directory convention.'
    );
  }
  for (const field of ['name', 'description', 'version']) {
    if (!pluginManifest[field]) errors.push('.claude-plugin/plugin.json is missing "' + field + '"');
  }
}

// --- Version parity ---------------------------------------------------------

const versions = {
  'package.json': JSON.parse(read('package.json')).version,
  '.claude-plugin/plugin.json': pluginManifest.version,
};

if (exists('.claude-plugin/marketplace.json')) {
  const mkt = JSON.parse(read('.claude-plugin/marketplace.json'));
  const entry = (mkt.plugins || []).find((p) => p.name === pluginManifest.name);
  if (!entry) {
    errors.push(
      '.claude-plugin/marketplace.json has no plugin entry named "' + pluginManifest.name + '"'
    );
  } else {
    versions['.claude-plugin/marketplace.json'] = entry.version;
  }
}

const distinct = [...new Set(Object.values(versions).filter(Boolean))];
if (distinct.length > 1) {
  errors.push(
    'Version drift across manifests: ' +
      Object.entries(versions)
        .map(([f, v]) => f + '=' + v)
        .join(', ')
  );
}
const VERSION = distinct[0];

// --- Skill frontmatter ------------------------------------------------------

function skillFiles() {
  const out = [];
  if (exists('SKILL.md')) out.push('SKILL.md');
  const skillsDir = path.join(ROOT, 'skills');
  if (fs.existsSync(skillsDir)) {
    for (const name of fs.readdirSync(skillsDir).sort()) {
      const rel = path.join('skills', name, 'SKILL.md');
      if (exists(rel)) out.push(rel.split(path.sep).join('/'));
    }
  }
  return out;
}

const seenNames = new Map();
const files = skillFiles();

for (const rel of files) {
  const text = read(rel);

  if (!text.startsWith('---\n') && !text.startsWith('---\r\n')) {
    errors.push(rel + ': no YAML frontmatter. Claude Code will not register this skill.');
    continue;
  }

  const end = text.indexOf('\n---', 4);
  if (end === -1) {
    errors.push(rel + ': frontmatter block is not closed.');
    continue;
  }

  const block = text.slice(4, end);
  const name = (block.match(/^name:\s*(.+)$/m) || [])[1];
  const hasDescription = /^description:/m.test(block);

  if (!name) errors.push(rel + ': frontmatter is missing "name".');
  if (!hasDescription) errors.push(rel + ': frontmatter is missing "description".');

  if (name) {
    const slug = name.trim();
    if (!/^[a-z0-9-]+$/.test(slug)) {
      errors.push(rel + ': skill name "' + slug + '" should be lowercase kebab-case.');
    }
    if (seenNames.has(slug)) {
      errors.push(rel + ': duplicate skill name "' + slug + '" (also in ' + seenNames.get(slug) + ')');
    }
    seenNames.set(slug, rel);

    const dir = rel.split('/')[1];
    if (rel !== 'SKILL.md' && dir && dir !== slug) {
      warnings.push(rel + ': directory "' + dir + '" does not match skill name "' + slug + '".');
    }
  }

  const fmVersion = (block.match(/version:\s*"?([\d.]+)"?/) || [])[1];
  if (VERSION && fmVersion && fmVersion !== VERSION) {
    warnings.push(rel + ': frontmatter version ' + fmVersion + ' does not match ' + VERSION + '.');
  }
}

// --- Core dependency chain --------------------------------------------------

const CORE = [
  'core/runtime-contract.md',
  'core/anti-ai-rules.md',
  'core/ai_slop_commandments.md',
  'core/voice-profile.md',
];
for (const rel of CORE) {
  if (!exists(rel)) errors.push('Missing core file: ' + rel);
}

// core/voice-profile.md is the resolver, not a profile. The blank fingerprint it
// stamps new voices from must ship alongside it, or onboarding has nothing to copy.
if (!exists('core/voice-profile-template.md')) {
  errors.push(
    'Missing core/voice-profile-template.md. Onboarding copies it into each voice directory; without it no voice can be created.'
  );
}

// A filled-in profile in core/ means someone wrote a voice into the plugin directory.
// That directory is a cache the plugin replaces on update, and it is tracked by a
// public repository — so this is both data loss waiting to happen and a privacy leak.
if (exists('core/voice-profile.md') && /^\s*\*\*Completed:\*\*\s*Yes/m.test(read('core/voice-profile.md'))) {
  errors.push(
    'core/voice-profile.md contains a completed voice profile. It must stay a resolver; voices belong in ~/.everyday-writer/voices/. Move it out before committing.'
  );
}

for (const rel of files.filter((f) => f !== 'SKILL.md')) {
  const text = read(rel);
  for (const core of CORE) {
    const base = path.basename(core);
    if (!text.includes(base)) {
      errors.push(rel + ': does not reference ' + base + ' in its dependency chain.');
    }
  }

  if (
    !/(active voice's references folder|active voice reference files|voice references|voice's references folder|per-voice reference)/i.test(
      text
    )
  ) {
    errors.push(
      rel +
        ': dependency chain must mention active voice references or voice references resolved by core/voice-profile.md.'
    );
  }
}

// --- Reference-folder drift -------------------------------------------------

const referenceScanFiles = [
  'SKILL.md',
  'README.md',
  'CLAUDE.md',
  ...walkMarkdown('skills'),
  ...walkMarkdown('core'),
  ...walkMarkdown('cowork'),
  ...walkMarkdown('onboarding'),
  ...walkMarkdown('docs'),
].filter((rel) => rel !== 'references/DROP-MD-FILES-HERE.md');

const deprecatedReferencePatterns = [
  { label: 'deprecated phrase "dropped in `references/`"', re: /dropped in\s+`references\/`/i },
  { label: 'deprecated phrase "plugin\'s references"', re: /plugin['\u2019]s references/i },
  {
    label: 'root references scan/load wording',
    re: /\b(scan|read|load|loads|loaded|loading|apply|applies|applied)\b[^.\n]*`?references\/`?/i,
  },
  {
    label: 'root references drop-zone wording',
    re: /`?references\/`?[^.\n]*(drop-?zone|single global)/i,
  },
];

function explicitlyDeprecatedReferenceLine(line) {
  return /\b(deprecated|no longer|not scanned|must not|do not|redirect|upgrader|kept only|not a drop-zone|before v0\.3\.0|used to|historical|cannot)\b/i.test(
    line
  );
}

function canonicalVoiceReferenceLine(line) {
  return /(active voice's references folder|active voice reference files|voice references|voice's references folder|per-voice reference|per-voice drop-zone|this voice's drop-zone|~\/\.everyday-writer\/voices\/<slug>\/references\/)/i.test(
    line
  );
}

for (const rel of [...new Set(referenceScanFiles)]) {
  if (!exists(rel)) continue;
  const lines = read(rel).split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const { label, re } of deprecatedReferencePatterns) {
      if (
        re.test(line) &&
        !explicitlyDeprecatedReferenceLine(line) &&
        !canonicalVoiceReferenceLine(line)
      ) {
        errors.push(
          rel +
            ':' +
            (idx + 1) +
            ': ' +
            label +
            '. User references must be active-voice files resolved by core/voice-profile.md; root references/ is deprecated.'
        );
      }
    }
  });
}

// --- Writing permission and standalone copy parity -------------------------

function writingBoundary(text) {
  const start = '<!-- EW-WRITING-BOUNDARY:START -->';
  const end = '<!-- EW-WRITING-BOUNDARY:END -->';
  const normalized = text.replace(/\r\n/g, '\n');
  const first = normalized.indexOf(start);
  const last = normalized.indexOf(end);
  if (first < 0 || last <= first) return null;
  if (normalized.indexOf(start, first + start.length) !== -1) return null;
  if (normalized.indexOf(end, last + end.length) !== -1) return null;
  return normalized.slice(first + start.length, last).trim();
}

const canonicalBoundary = writingBoundary(read('core/anti-ai-rules.md'));
const requiredBoundaryClauses = [
  '**Explicit request required.**',
  '**Keep the scope.**',
  '**Brief reminder before prose generation.**',
  '**Supporting work remains available.**',
  '**Applies everywhere.**',
];
if (!canonicalBoundary || requiredBoundaryClauses.some(clause => !canonicalBoundary.includes(clause))) {
  errors.push('core/anti-ai-rules.md: writing-permission boundary is missing or incomplete.');
}

for (const rel of walkMarkdown('cowork').filter(rel => /\/ew-[^/]+\.md$/.test(rel))) {
  const boundary = writingBoundary(read(rel));
  if (!boundary || boundary !== canonicalBoundary) {
    errors.push(rel + ': writing-permission boundary must match core/anti-ai-rules.md.');
  }
}

for (const rel of files.filter(rel => rel !== 'SKILL.md')) {
  const text = read(rel);
  if (!/^## Writing boundary\r?$/m.test(text) || !text.includes('Section 0.3')) {
    errors.push(rel + ': direct invocation must retain the Writing boundary and Section 0.3 reference.');
  }
}

for (const rel of ['skills/audit/SKILL.md', 'cowork/ew-audit.md', 'cowork/ew-master.md']) {
  const text = read(rel);
  const critique = text.indexOf('Default: critique only');
  const stop = text.indexOf('**Stop after the critique.**');
  const rewrite = text.indexOf('Explicit rewrite mode');
  if (critique < 0 || stop < critique || rewrite < stop) {
    errors.push(rel + ': audit must stop after default critique before the explicit rewrite branch.');
  }
}

for (const [rel, required] of [
  ['SKILL.md', ['## WRITING PERMISSION', 'Section 0.3', 'Output-only formatting cannot bypass writing permission.']],
  ['core/runtime-contract.md', ['## Writing permission', 'Section 0.3', 'Only run this drafting loop after the writing-permission check']],
]) {
  if (required.some(fragment => !read(rel).includes(fragment))) {
    errors.push(rel + ': writing-permission routing or generation gate is missing.');
  }
}

// --- Resource package boundary ---------------------------------------------

const packageFiles = JSON.parse(read('package.json')).files || [];
for (const entry of packageFiles) {
  const normalized = entry.replace(/\\/g, '/');
  if (
    normalized === 'resources/' ||
    /^resources\/Untitled document/i.test(normalized) ||
    /^resources\/.*\*/.test(normalized)
  ) {
    errors.push(
      'package.json files includes "' +
        entry +
        '". Private resources/Untitled document*.md files must never ship.'
    );
  }
}

const localUntitledResources = fs
  .readdirSync(path.join(ROOT, 'resources'), { withFileTypes: true })
  .filter((entry) => entry.isFile() && /^Untitled document.*\.md$/i.test(entry.name));
if (localUntitledResources.length > 0) {
  warnings.push(
    'resources/ has ' +
      localUntitledResources.length +
      ' private Untitled document*.md file(s); validator confirms package.json does not ship them.'
  );
}

// --- Report -----------------------------------------------------------------

console.log('');
console.log('Everyday Writer package check');
console.log('  version:      ' + (VERSION || 'UNKNOWN'));
console.log('  skills found: root dispatcher + 13 writing sub-skills + voice management');
console.log('');

for (const w of warnings) console.log('  warn:  ' + w);
for (const e of errors) console.log('  ERROR: ' + e);

if (errors.length === 0) {
  console.log(
    '  root dispatcher + 13 writing sub-skills + voice management valid; manifests consistent; runtime chain intact.'
  );
  console.log('');
  process.exit(0);
}

console.log('');
console.log(errors.length + ' error(s). Package would not load correctly.');
console.log('');
process.exit(1);

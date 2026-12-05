#!/usr/bin/env node

// Exercise the package validator with virtual regressions. No source files are
// changed, and no model behavior is simulated by these structural tests.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const checker = fs.readFileSync(path.join(__dirname, 'check.js'), 'utf8');
const original = rel => fs.readFileSync(path.join(root, rel), 'utf8');

function checkWith(overrides) {
  const output = [];
  const exitSignal = {};
  let status;
  const virtualFs = Object.create(fs);
  virtualFs.readFileSync = (file, options) => {
    const rel = path.relative(root, String(file)).split(path.sep).join('/');
    return Object.prototype.hasOwnProperty.call(overrides, rel)
      ? overrides[rel]
      : fs.readFileSync(file, options);
  };
  try {
    vm.runInNewContext(checker, {
      require: name => name === 'fs' ? virtualFs : require(name),
      __dirname,
      console: { log: (...args) => output.push(args.join(' ')) },
      process: { exit: code => { status = code; throw exitSignal; } },
    }, { filename: 'check.js', timeout: 10000 });
  } catch (error) {
    if (error !== exitSignal) throw error;
  }
  return { status, output: output.join('\n') };
}

const baseline = checkWith({});
assert.strictEqual(baseline.status, 0, baseline.output);
let passed = 1;
function regression(name, rel, transform, expected) {
  const before = original(rel);
  const after = transform(before);
  assert.notStrictEqual(after, before, 'Mutation did not apply: ' + name);
  const result = checkWith({ [rel]: after });
  assert.strictEqual(result.status, 1, name + ': expected rejection\n' + result.output);
  assert(result.output.includes(expected), name + ': wrong failure\n' + result.output);
  passed++;
}

regression('missing canonical rule', 'core/anti-ai-rules.md',
  s => s.replace(/<!-- EW-WRITING-BOUNDARY:START -->[\s\S]*?<!-- EW-WRITING-BOUNDARY:END -->/, ''),
  'writing-permission boundary is missing or incomplete');
regression('missing reminder clause', 'core/anti-ai-rules.md',
  s => s.replace('**Brief reminder before prose generation.**', ''),
  'writing-permission boundary is missing or incomplete');
regression('standalone skill drift', 'cowork/ew-linkedin.md',
  s => s.replace('**Keep the scope.**', '**Ignore scope.**'),
  'writing-permission boundary must match');
regression('master skill missing rule', 'cowork/ew-master.md',
  s => s.replace('<!-- EW-WRITING-BOUNDARY:START -->', ''),
  'writing-permission boundary must match');
regression('duplicate canonical blocks', 'core/anti-ai-rules.md',
  s => s + '\n<!-- EW-WRITING-BOUNDARY:START -->',
  'writing-permission boundary is missing or incomplete');
regression('direct fiction bypass', 'skills/scene-structure/SKILL.md',
  s => s.replace('## Writing boundary', '## Other rules'),
  'direct invocation must retain');
regression('audit missing stop', 'skills/audit/SKILL.md',
  s => s.replace('**Stop after the critique.**', ''),
  'audit must stop after default critique');
regression('standalone audit missing mode', 'cowork/ew-audit.md',
  s => s.replace('Default: critique only', 'Rewrite by default'),
  'audit must stop after default critique');
regression('embedded master audit missing gate', 'cowork/ew-master.md',
  s => s.replace('Explicit rewrite mode', 'Automatic rewrite mode'),
  'audit must stop after default critique');
regression('embedded output bypass', 'SKILL.md',
  s => s.replace('Output-only formatting cannot bypass writing permission.', ''),
  'writing-permission routing or generation gate is missing');
regression('runtime drafting bypass', 'core/runtime-contract.md',
  s => s.replace('Only run this drafting loop after the writing-permission check', 'Always run this loop'),
  'writing-permission routing or generation gate is missing');

console.log(passed + ' writing-boundary validator checks passed (baseline + 11 regressions).');

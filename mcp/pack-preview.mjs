import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writingFilesToLoad } from './writing-workflows.mjs';

const repo = fileURLToPath(new URL('../', import.meta.url));
const { name, version, license, engines, dependencies } = JSON.parse(
  await readFile(new URL('./package.json', import.meta.url), 'utf8')
);
const stage = await mkdtemp(path.join(tmpdir(), 'ew-mcp-pack-'));
try {
  const publicFiles = [
    'LICENSE', 'mcp/stdio.mjs', 'mcp/server.mjs', 'mcp/writing-workflows.mjs',
    'mcp/local-workspace.mjs', 'mcp/workspace_io.py', 'mcp/illustration-guide.md',
    'mcp/illustrator-LICENSE.txt', 'skills/world-builder/scripts/resume-chapter.js',
    ...writingFilesToLoad
  ];
  for (const file of publicFiles) {
    const target = path.join(stage, file);
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(path.join(repo, file), target);
  }
  await copyFile(path.join(repo, 'mcp/README.md'), path.join(stage, 'README.md'));
  const manifest = {
    name, version, private: true, license, engines, dependencies,
    bin: { 'everyday-writer-mcp': 'mcp/stdio.mjs' }
  };
  await writeFile(path.join(stage, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
  const lock = JSON.parse(await readFile(new URL('./package-lock.json', import.meta.url), 'utf8'));
  const runtimePackages = Object.entries(lock.packages).filter(([file, pkg]) => file && !pkg.dev);
  lock.packages = { '': { name, version, license, dependencies, engines, bin: manifest.bin },
    ...Object.fromEntries(runtimePackages) };
  await writeFile(path.join(stage, 'npm-shrinkwrap.json'), JSON.stringify(lock, null, 2) + '\n');
  const metadata = execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--ignore-scripts', '--json'
  ], { cwd: stage, encoding: 'utf8' });
  const [archive] = JSON.parse(metadata);
  assert.deepEqual(archive.files.map(file => file.path).sort(),
    [...publicFiles, 'README.md', 'package.json', 'npm-shrinkwrap.json'].sort(), 'Unexpected preview package inventory');
  const output = path.join(repo, 'dist', archive.filename);
  await mkdir(path.dirname(output), { recursive: true });
  await copyFile(path.join(stage, archive.filename), output);
  console.log(output);
} finally {
  await rm(stage, { recursive: true, force: true });
}

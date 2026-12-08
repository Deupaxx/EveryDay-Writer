import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { name, version } = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'));
const archive = fileURLToPath(new URL('../dist/' + name + '-' + version + '.tgz', import.meta.url));
const consumer = await mkdtemp(path.join(tmpdir(), 'ew-preview-install-'));
try {
  execFileSync(process.execPath, [
    process.env.npm_execpath, 'install', '--prefix', consumer, '--ignore-scripts', '--omit=dev',
    '--no-audit', '--no-fund', archive
  ], { cwd: consumer, stdio: 'inherit' });
  execFileSync(process.execPath, ['--test'], {
    cwd: fileURLToPath(new URL('.', import.meta.url)),
    stdio: 'inherit',
    env: { ...process.env, EW_TEST_SERVER_ENTRY: path.join(consumer, 'node_modules', name, 'mcp', 'stdio.mjs') }
  });
} finally {
  await rm(consumer, { recursive: true, force: true });
}

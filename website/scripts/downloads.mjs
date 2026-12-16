import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// Build from this checkout so a visitor never gets an older registry release.
const root = fileURLToPath(new URL('../../', import.meta.url))
const downloads = path.join(root, 'website/public/downloads')
const dist = path.join(root, 'dist')
const manifest = async file => JSON.parse(await readFile(path.join(root, file), 'utf8'))
const skill = await manifest('package.json')
const mcp = await manifest('mcp/package.json')
const run = (...args) => execFileSync(process.execPath, args, { cwd: root, encoding: 'utf8' })

run('bin/check.js')
run('bin/package-claude-skill.js', '--check')
run('mcp/pack-preview.mjs')
const [pack] = JSON.parse(run(process.env.npm_execpath, 'pack', '--json', '--ignore-scripts', '--pack-destination', dist))
assert.deepEqual(pack.files.map(f => f.path).sort(),
  [...skill.files.filter(f => !f.startsWith('!')), 'LICENSE', 'package.json'].sort(),
  'The installer inventory differs from the reviewed file list')

const files = {
  'everyday-writer.tgz': pack.filename,
  'everyday-writer-mcp.tgz': mcp.name + '-' + mcp.version + '.tgz',
  'everyday-writer-claude-skill.zip': 'everyday-writer-claude-skill.zip',
}
await mkdir(downloads, { recursive: true })
for (const entry of await readdir(downloads, { withFileTypes: true })) {
  assert(entry.isFile() && (Object.hasOwn(files, entry.name) || entry.name === 'SHA256SUMS.txt'),
    'Unexpected download file: ' + entry.name)
}
const sums = []
for (const [name, artifact] of Object.entries(files)) {
  const data = await readFile(path.join(dist, artifact))
  await writeFile(path.join(downloads, name), data)
  sums.push(createHash('sha256').update(data).digest('hex') + '  ' + name)
}
await writeFile(path.join(downloads, 'SHA256SUMS.txt'), sums.join('\n') + '\n')
console.log('Prepared skill, MCP and Claude downloads with SHA-256 checksums.')

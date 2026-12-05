import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const maxBytes = 100_000;
const maxFiles = 1000;

function* entriesIn(directory) {
  const handle = fs.opendirSync(directory);
  try {
    let entry;
    while ((entry = handle.readSync()) !== null) yield entry;
  } finally {
    handle.closeSync();
  }
}

// The grant is supplied by the person starting the local server, never by an MCP call.
export function openWorkspace(grant) {
  if (!grant) return null;
  if (!path.isAbsolute(grant)) throw new Error('EW_WORKSPACE_READ must be an absolute directory path.');
  const root = path.resolve(grant);

  function inspect(target, directory) {
    const info = fs.lstatSync(target);
    if (info.isSymbolicLink() || (directory ? !info.isDirectory() : !info.isFile())) {
      throw new Error('Workspace path is redirected or has an unexpected type.');
    }
    const real = fs.realpathSync(target);
    const equal = process.platform === 'win32'
      ? real.toLowerCase() === target.toLowerCase()
      : real === target;
    if (!equal) throw new Error('Workspace path is redirected.');
    return info;
  }
  const rootIdentity = inspect(root, true);

  function inspectRoot() {
    const current = inspect(root, true);
    if (current.dev !== rootIdentity.dev || current.ino !== rootIdentity.ino) {
      throw new Error('The configured workspace directory changed. Restart the server after checking it.');
    }
  }

  function resolve(id, create = false, directory = false) {
    if (typeof id !== 'string' || !id || path.isAbsolute(id) || id.includes('\\')) {
      throw new Error('Use a workspace-relative Markdown path with forward slashes.');
    }
    const parts = id.split('/');
    if (parts.some(part => !part || part === '.' || part === '..' || part.startsWith('.') ||
        /[<>:"|?*\x00-\x1f]/.test(part) || /[ .]$/.test(part)) ||
        (!directory && !parts.at(-1).toLowerCase().endsWith('.md'))) {
      throw new Error('Use a workspace-relative path without hidden or parent components.');
    }
    let current = root;
    inspectRoot();
    for (let i = 0; i < parts.length; i++) {
      current = path.join(current, parts[i]);
      if (!create || i < parts.length - 1) inspect(current, directory || i < parts.length - 1);
    }
    return current;
  }

  function read(id) {
    const target = resolve(id);
    const expected = inspect(target, false);
    const handle = fs.openSync(target, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    try {
      const stat = fs.fstatSync(handle);
      if (!stat.isFile() || stat.size > maxBytes) throw new Error('The Markdown file is too large or is not a regular file.');
      if (stat.dev !== expected.dev || stat.ino !== expected.ino) throw new Error('The workspace file changed during access.');
      const verified = inspect(resolve(id), false);
      if (stat.dev !== verified.dev || stat.ino !== verified.ino) throw new Error('The workspace file changed during access.');
      const data = Buffer.alloc(maxBytes + 1);
      const count = fs.readSync(handle, data, 0, data.length, 0);
      if (count > maxBytes) throw new Error('The Markdown file is too large.');
      return data.subarray(0, count).toString('utf8');
    } finally {
      fs.closeSync(handle);
    }
  }

  function search(query) {
    const matches = [];
    const pending = [{ dir: root, prefix: '' }];
    let visited = 0;
    let truncated = false;
    let skippedOversized = 0;
    while (pending.length) {
      inspectRoot();
      const { dir, prefix } = pending.pop();
      inspect(dir, true);
      for (const entry of entriesIn(dir)) {
        if (++visited > maxFiles) { truncated = true; break; }
        if (entry.name.startsWith('.')) continue;
        const id = prefix ? prefix + '/' + entry.name : entry.name;
        if (entry.isSymbolicLink()) continue;
        if (entry.isDirectory()) pending.push({ dir: path.join(dir, entry.name), prefix: id });
        else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
          try {
            const content = read(id);
            const index = content.toLowerCase().indexOf(query.toLowerCase());
            if (index >= 0) matches.push({ id, excerpt: content.slice(Math.max(0, index - 100), index + query.length + 100) });
          } catch (error) {
            if (!/too large/.test(error.message)) throw error;
            skippedOversized++;
          }
        }
        if (matches.length >= 20) { truncated = true; break; }
      }
      if (truncated) break;
    }
    return { matches, truncated, skippedOversized };
  }

  function create(id, content) {
    if (Buffer.byteLength(content, 'utf8') > maxBytes) throw new Error('The Markdown file is too large.');
    const target = resolve(id, true);
    const parent = path.dirname(target);
    const temp = path.join(parent, '.ew-create-' + crypto.randomBytes(16).toString('hex'));
    let createdTemp = false;
    let published = false;
    try {
      const handle = fs.openSync(temp, 'wx', 0o600);
      createdTemp = true;
      try {
        fs.writeFileSync(handle, content, 'utf8');
      } finally {
        fs.closeSync(handle);
      }
      resolve(id, true);
      fs.linkSync(temp, target);
      published = true;
    } finally {
      if (createdTemp) {
        try { fs.unlinkSync(temp); }
        catch (error) {
          if (!published) throw error;
        }
      }
    }
    return { id };
  }

  function createDirectory(id) {
    const target = resolve(id, true, true);
    fs.mkdirSync(target);
    return { id };
  }

  return { read, search, create, createDirectory };
}

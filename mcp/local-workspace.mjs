import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const helper = fileURLToPath(new URL('./workspace_io.py', import.meta.url));

// Python supplies descriptor-relative operations on POSIX and pinned Win32 handles.
// Neither the executable nor the grant can be selected by a model tool call.
export function openWorkspace(grant) {
  if (!grant) return null;
  if (!path.isAbsolute(grant)) throw new Error('EW_WORKSPACE_READ must be an absolute directory path.');
  const root = path.resolve(grant);
  const python = process.env.EW_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  let identity;
  function call(op, args = {}) {
    const child = spawnSync(python, ['-I', '-X', 'utf8', helper], {
      input: JSON.stringify({ root, identity, op, ...args }),
      encoding: 'utf8', maxBuffer: 2_000_000, windowsHide: true
    });
    if (child.error || child.status !== 0) {
      throw new Error('Workspace operation interrupted. Check the Python 3.10+ installation and the project folder before retrying.');
    }
    const response = JSON.parse(child.stdout);
    if (response.error) throw new Error(response.error);
    return response.result;
  }
  identity = call('bind');
  return {
    read: id => call('read', { id }).text,
    snapshot: id => call('read', { id }),
    search: query => call('search', { query }),
    create: (id, content) => call('create', { id, content }),
    edit: args => call('edit', args),
    createDirectory: id => call('mkdir', { id })
  };
}

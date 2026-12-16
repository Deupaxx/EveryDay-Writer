import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { documentation } from './Navigation'

const install = 'npm install --ignore-scripts ./everyday-writer-mcp.tgz'
const connect = 'codex mcp add everyday-writer -- node (Resolve-Path .\\node_modules\\everyday-writer-mcp\\mcp\\stdio.mjs).Path'
const connectUnix = 'codex mcp add everyday-writer -- node "$PWD/node_modules/everyday-writer-mcp/mcp/stdio.mjs"'
const prompt = 'Use Everyday Writer’s document_statistics tool to count the words and characters in “A quiet morning.” Exclude the quotation marks.'

function Snippet({ label, text, code = true }: { label: string, text: string, code?: boolean }) {
  const [state, setState] = useState('Copy')
  const content = useRef<HTMLElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState('Copied')
    } catch {
      if (content.current) window.getSelection()?.selectAllChildren(content.current)
      setState('Copy manually')
    }
    window.setTimeout(() => setState('Copy'), 3000)
  }
  return <div className="lp-snippet">
    <div><span>{label}</span>
      <button type="button" onClick={copy} aria-live="polite">
        {state === 'Copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {state}<span className="sr-only"> {label}</span>
      </button>
    </div>
    <pre><code ref={content}>{code ? text.split(/(\bnpm\b|\bcodex\b|Resolve-Path|--[a-z-]+)/g)
      .map((part, index) => index % 2 ? <span key={index} className={part.startsWith('--') ? 'option' : 'command'}>{part}</span> : part) : text}</code></pre>
  </div>
}

export default function Setup() {
  const guide = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const reveal = () => {
      if (location.hash === '#get-started' && guide.current) guide.current.open = true
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [])
  return <details ref={guide} id="get-started" className="lp-guide">
    <summary>Get started <ArrowUpRight aria-hidden="true" size={17} /></summary>
    <section className="lp-setup lp-section lp-panel">
    <div>
      <span className="lp-section-label">Get started</span>
      <h2>Set up the <em>local preview.</em></h2>
      <p>Use Node.js 20+ and an assistant that supports local MCP servers. The server can read your notes only after you grant access to a folder.</p>
      <a className="lp-text-link" href={documentation}>Setup and workspace permissions <ArrowUpRight size={16} aria-hidden="true" /></a>
      <div className="lp-skill-downloads">
        <h3>Prefer a standalone skill?</h3>
        <p><a download href="/downloads/everyday-writer-claude-skill.zip">Download the Claude ZIP</a> and upload it in Claude under Plugins → Add → Upload plugin.</p>
        <p>For Codex, <a download href="/downloads/everyday-writer.tgz">download the installer</a> and run this from its folder.</p>
        <Snippet label="Codex skill" text="npx --package=./everyday-writer.tgz everyday-writer install" />
      </div>
    </div>
    <ol>
      <li>
        <h3>1. Install the MCP server</h3>
        <p><a download href="/downloads/everyday-writer-mcp.tgz">Download Everyday Writer MCP</a> and put the archive in an empty folder you’ll keep. Open a terminal there and run this command.</p>
        <Snippet label="Terminal" text={install} />
      </li>
      <li>
        <h3>2. Connect your assistant</h3>
        <p>For Codex CLI, run the command for your system in the same folder.</p>
        <Snippet label="Windows · PowerShell" text={connect} />
        <Snippet label="macOS or Linux" text={connectUnix} />
        <p>In another MCP client, choose <code>stdio</code>. Use the full path to Node as the command and the absolute path to <code>node_modules/everyday-writer-mcp/mcp/stdio.mjs</code> as one argument.</p>
      </li>
      <li>
        <h3>3. Check the connection</h3>
        <p>Restart the client or reload its MCP connections. Try this message in your assistant.</p>
        <Snippet label="Test prompt" text={prompt} code={false} />
        <p>Expect 3 words and 16 characters, including the spaces and period.</p>
      </li>
    </ol>
    <div className="lp-license">
      <h3>Free and open source.</h3>
      <div><p>Everyday Writer runs locally under the MIT license. The server needs no account or API key. Your AI client has its own costs and data policies.</p>
        <p><a download href="/downloads/SHA256SUMS.txt">Download SHA-256 checksums</a></p></div>
    </div>
    </section>
  </details>
}

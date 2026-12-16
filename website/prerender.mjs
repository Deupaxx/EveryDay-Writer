import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

// Serve the complete article and setup commands even before React loads.
const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' })
try {
  const { default: Landing } = await vite.ssrLoadModule('/src/components/Landing.tsx')
  let html = await readFile('dist/index.html', 'utf8')
  if (process.env.SITE_ORIGIN) {
    const { origin, protocol } = new URL(process.env.SITE_ORIGIN)
    if (!['http:', 'https:'].includes(protocol)) throw new Error('SITE_ORIGIN must be an HTTP(S) origin')
    html = html
      .replace('content="/cover.jpg"', `content="${origin}/cover.jpg"`)
      .replace('</head>', `<link rel="canonical" href="${origin}/" />\n    <meta property="og:url" content="${origin}/" />\n  </head>`)
  }
  const page = renderToString(createElement(Landing))
  await writeFile('dist/index.html', html.replace('<div id="root"></div>', () => `<div id="root">${page}</div>`))
} finally {
  await vite.close()
}

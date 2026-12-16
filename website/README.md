# Everyday Writer website

Run these commands in `website/` with Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

- `npm run lint` checks TypeScript.
- `npm run build` checks types, builds with Vite and pre-renders the homepage in `dist/`.
- `npm run preview` serves the latest build locally.

Development and production builds generate the three public downloads from the parent checkout. Keep the repository together during builds. Deploy only the contents of `website/dist/`.

For a release, run the following from the repository root with Node 24 and Python 3.10+ available as `python`.

```sh
npm ci --prefix mcp --ignore-scripts
npm ci --prefix website --ignore-scripts
npm run launch:check
```

This checks the installer, writing rules, chapter recovery, MCP server, diagram layouts, page links and downloads. The download tests use a temporary home and install the generated archives.

The build assumes hosting at the site root. Once a public domain is chosen, set `SITE_ORIGIN` to its HTTPS origin in the build environment to include canonical and absolute social URLs.

// Copies the API and MCP docs from sagbot.app into docs/ as Markdown. Run: node scripts/sync-docs.mjs
import { mkdir, writeFile } from 'node:fs/promises'

const SITE = 'https://sagbot.app'

const between = (md, from, to, page) => {
  const start = md.indexOf(from)
  const end = to ? md.indexOf(to, start) : md.length
  if (start < 0 || end < 0) throw new Error(`${page}: "${start < 0 ? from : to}" not found, the page changed`)
  return md.slice(start, end)
}

// Docs pages open with the docs menu: keep everything from the H1 on
const fromH1 = (md, page) => between(md, '\n# ', null, page)

// The /mcp page is a landing page: keep only the setup steps, one H2 per client
const setup = (md, page) =>
  `# Connect the SagBot MCP server\n\nServer URL: \`https://mcp.sagbot.app/mcp\` (Streamable HTTP). Sign in from the client, or send a personal API token.\n\n${between(
    md,
    '### Install the plugin',
    'Every parameter, limit and error',
    page,
  )
    .replace(/### Set up your tool\n\nPick your tool\.\n\n/, '')
    .replace(/^### /gm, '## ')}`

const PAGES = [
  ['/docs', 'getting-started.md', fromH1],
  ['/docs/scan-api', 'scan-api.md', fromH1],
  ['/docs/visibility-api', 'visibility-api.md', fromH1],
  ['/docs/mcp', 'mcp.md', fromH1],
  ['/mcp', 'mcp-setup.md', setup],
]

const isJson = (code) => {
  try {
    JSON.parse(code)
    return true
  } catch {
    return false
  }
}

function language(code) {
  if (isJson(code)) return 'json'
  if (/^HTTP\/\d/.test(code)) return 'http'
  if (/^\[[\w.]+\]\n/.test(code)) return 'toml'
  if (/^on: /.test(code)) return 'yaml'
  if (/^(curl|claude|opencode|grok|export|# Scan\.) ?/.test(code)) return 'bash'
  return 'text'
}

const tagFences = (md) => md.replace(/^```\n([\s\S]*?)\n```$/gm, (_, code) => `\`\`\`${language(code)}\n${code}\n\`\`\``)

const files = await Promise.all(
  PAGES.map(async ([path, file, pick]) => {
    const res = await fetch(SITE + path, { headers: { accept: 'text/markdown' } })
    const type = res.headers.get('content-type') ?? ''
    if (!res.ok || !type.startsWith('text/markdown')) throw new Error(`${path}: ${res.status} ${type}`)
    const body = tagFences(pick(await res.text(), path).trim())
    return [file, `<!-- Copied from ${SITE}${path} by scripts/sync-docs.mjs. Edit the page, not this file. -->\n\n${body}\n`]
  }),
)

// Written only once every page was read, so a failed run leaves docs/ as it was
const out = new URL('../docs/', import.meta.url)
await mkdir(out, { recursive: true })
for (const [file, text] of files) await writeFile(new URL(file, out), text)
console.log(files.map(([file, text]) => `docs/${file} ${text.length}`).join('\n'))

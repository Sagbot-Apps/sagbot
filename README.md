# SagBot: AI visibility tool and free AI-readiness checker

[![Enter your domain at sagbot.app and scan it](assets/scan-input.svg)](https://sagbot.app/#scan)

[![SagBot score for sagbot.app](https://sagbot.app/badge/sagbot.app.svg)](https://sagbot.app/d/sagbot.app)

[![MDN HTTP Observatory grade for sagbot.app](https://img.shields.io/mozilla-observatory/grade/sagbot.app?label=observatory)](https://developer.mozilla.org/en-US/observatory/analyze?host=sagbot.app)
[![Security Headers grade for sagbot.app: A](https://img.shields.io/badge/security%20headers-A-brightgreen)](https://securityheaders.com/?q=https%3A%2F%2Fsagbot.app%2F&followRedirects=on)
[![SSL Labs grade for sagbot.app: A+](https://img.shields.io/badge/SSL%20Labs-A%2B-brightgreen)](https://www.ssllabs.com/ssltest/analyze.html?d=sagbot.app&latest)
[![PageSpeed Insights performance for sagbot.app, desktop: 99](https://img.shields.io/badge/PageSpeed%20Insights-99-brightgreen)](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fsagbot.app%2F&form_factor=desktop)

**[SagBot](https://sagbot.app/) shows whether ChatGPT, Gemini, Perplexity, Google AI Overviews and AI Mode name your
brand, and what to fix on your site so AI can read and quote it.** Ask ChatGPT 5 of your buyers' questions free, without an
account, put one question to all five for $1, or track your questions every week from $0.035 an answer, with no subscription.

The site part is a free AI-readiness scan. Enter a domain and it runs 50 checks, then gives two scores out of 100: **Agent-ready** (can AI bots and agents reach and use the site) and
**Answer-ready** (is the text easy for AI to quote). The scores don't predict whether ChatGPT or Gemini
will cite you. Every failing check comes with a fix written for coding agents: paste it into Claude Code,
Cursor, Copilot or Codex.

No install. About 20 seconds per scan. 3 free scans a day without an account; a free account gives you more.

[![Site status](https://img.shields.io/endpoint?url=https%3A%2F%2Fstatus.sagbot.app%2Fapi%2Fbadge%3Fid%3Dhome%26label%3DSite)](https://status.sagbot.app/)
[![API status](https://img.shields.io/endpoint?url=https%3A%2F%2Fstatus.sagbot.app%2Fapi%2Fbadge%3Fid%3Dapi%26label%3DAPI)](https://status.sagbot.app/)
[![MCP status](https://img.shields.io/endpoint?url=https%3A%2F%2Fstatus.sagbot.app%2Fapi%2Fbadge%3Fid%3Dmcp%26label%3DMCP)](https://status.sagbot.app/)
[![mcptry](https://mcptry.com/badge/app.sagbot/sagbot)](https://mcptry.com/servers/app.sagbot/sagbot)
[![contextdog status](https://contextdog.com/badge/app.sagbot/sagbot.svg)](https://contextdog.com/s/app.sagbot/sagbot)

[![SagBot: see your site the way AI bots and agents do](https://sagbot.app/og-image.png)](https://sagbot.app/)

**Run a scan:** [sagbot.app](https://sagbot.app/) ·
**Scan from a link:** `https://sagbot.app/?domain=example.com` ·
**All 50 checks:** [checks.md](checks.md)

## Contents

- [What does SagBot check?](#what-does-sagbot-check)
- [How are the scores calculated?](#how-are-the-scores-calculated)
- [How does a scan work?](#how-does-a-scan-work)
- [Add a score badge to your site](#add-a-score-badge-to-your-site)
- [Scan from your coding agent (MCP)](#scan-from-your-coding-agent-mcp)
- [Scan API](#scan-api)
- [AI visibility API](#ai-visibility-api)
- [Free tools](#free-tools)
- [Pricing](#pricing)
- [Who is SagBot for?](#who-is-sagbot-for)
- [Guides](#guides)
- [FAQ](#faq)
- [For site owners: the SagBot fetcher](#for-site-owners-the-sagbot-fetcher)
- [Links](#links)

## What does SagBot check?

SagBot checks the files, headers and markup that decide whether AI can read your site and quote it.
The checks fall into four groups:

| Group | Score | What it looks at |
|---|---|---|
| **Agent** | Agent-ready | Whether AI crawlers, search bots and browsing agents are allowed in, and whether they find Markdown, `llms.txt` and `/.well-known` discovery files once they arrive. |
| **SEO** | Answer-ready | The basics every answer engine still leans on: status code, HTTPS, indexability, Googlebot access, snippet controls, crawlable links, canonical URLs, titles and descriptions. |
| **GEO** | Answer-ready | How quotable your page is for generative engines: a clear entity, valid JSON-LD that matches the page, `sameAs` profiles, server-rendered text. |
| **AEO** | Answer-ready | Whether questions on the page have direct answers and the schema to match, so assistants can lift them as written. |

What a single scan covers:

- `robots.txt` rules for [28 AI bots](https://sagbot.app/ai-crawlers) from OpenAI, Anthropic, Google, Perplexity, Apple, Meta, Amazon, Mistral, Moonshot (Kimi), ByteDance, DuckDuckGo and Common Crawl
- `Content-Signal` (search, AI answers, AI training) and the IETF aipref `__usage_ai-training` group
- XML sitemap, `llms.txt` and `llms-full.txt`
- Markdown for agents (`Accept: text/markdown`) and `Link` headers
- Search for agents: a site search endpoint at `/.well-known/search` with `agent:*` meta tags (Cloudflare Search for Agents)
- JSON-LD, Organization / Person entity, `sameAs`, OpenGraph, meta description, title, canonical, `hreflang`
- Concise answer paragraphs, question headings, FAQPage / QAPage schema, author and date
- Agent protocols for APIs and apps: RFC 9727 API catalog, OAuth / OIDC discovery, RFC 9728 protected resource metadata, MCP server card, A2A agent card, agent skills index, ARD manifest (`ard.json`), `auth.md`, WebMCP
- Agentic commerce for shops: Universal Commerce Protocol (UCP), Agentic Commerce Protocol (ACP), x402, MPP

Pick a site type before scanning (**Content site**, **API or app**, **Shop**) and SagBot runs the
checks that apply to it. Full list with weights: **[checks.md](checks.md)**.

## How are the scores calculated?

Each check returns pass, partial or fail. A pass earns its full weight, a partial earns half, a
fail earns nothing.

- **Agent-ready** = weighted share of passed Agent checks, 0–100.
- **Answer-ready** = average of the SEO, GEO and AEO scores, 0–100.
- Checks marked *advice* never change a score (new or optional specs such as WebMCP, `auth.md`, x402). They show *found*, *warning* (there but broken) or a tip with how to add it. The scan API and MCP list them separately as `advice`, never among the fixes.
- Checks SagBot couldn't see (a timeout, a blocked request) count as *couldn't check*, never as a fail.
- Fixes are ranked by how many points each one adds, biggest first.

## How does a scan work?

1. Enter a domain on [sagbot.app](https://sagbot.app/) and pick a site type.
2. SagBot reads `robots.txt`, the homepage (as HTML and as Markdown), the sitemap, `llms.txt` and a few `/.well-known` files.
3. It runs the checks, scores them and shows the report on the domain's page: `https://sagbot.app/d/{host}`.
4. Copy one fix, or all of them as a single prompt, into your coding agent and review the changes before you ship.

Each domain has one page, and it always shows the latest result, so that's the link to share. Older
`/r/{id}` links redirect to it. Every SagBot page is also served as Markdown:
`curl -H 'Accept: text/markdown' https://sagbot.app/d/{host}`.

**Scan from any page.** Save this as a bookmark and click it on any site to scan that site:
`javascript:location.href='https://sagbot.app/?utm_source=bookmarklet&utm_medium=bookmark&domain='+encodeURIComponent(location.host)`.
On iPhone and iPad, add the [SagBot Scan URL](https://www.icloud.com/shortcuts/cb8bd2cd95f7480297ba862dbd5dda15)
shortcut and pick it from the Share menu.

## Add a score badge to your site

Show your scores on your site or GitHub profile. The badge is live: it updates within an hour of a new
scan and links to your report.

| Look | Example | Image URL |
|---|---|---|
| Full | [![SagBot score for sagbot.app](https://sagbot.app/badge/sagbot.app.svg)](https://sagbot.app/d/sagbot.app) | `https://sagbot.app/badge/{host}.svg` |
| Compact | [![SagBot score for sagbot.app](https://sagbot.app/badge/sagbot.app.svg?style=compact)](https://sagbot.app/d/sagbot.app) | `https://sagbot.app/badge/{host}.svg?style=compact` |

Markdown:

```markdown
[![SagBot score for example.com](https://sagbot.app/badge/example.com.svg)](https://sagbot.app/d/example.com)
```

HTML:

```html
<a href="https://sagbot.app/d/example.com" target="_blank" rel="noopener">
  <img src="https://sagbot.app/badge/example.com.svg" alt="SagBot score for example.com" />
</a>
```

**White-label badge.** The owner of a [verified site](https://sagbot.app/dashboard/domains) can replace "SagBot · host" with
"AI score" for $1 a month per site, paid from the balance. Turn it on in the badge generator; if the balance can't
pay the next month, the usual badge comes back until you top up.

Every report has a generator that fills in your domain. `Agent` on the badge is the Agent-ready score
and `SEO·GEO·AEO` is the Answer-ready score. A domain without a result shows `not scanned`.

## Scan from your coding agent (MCP)

Your AI tool can scan your site and fix what it finds without leaving your repo. SagBot's MCP server is
`https://mcp.sagbot.app/mcp` (Streamable HTTP). Add that URL to your tool: it opens SagBot in your browser, you sign
in (a new email gets a free account) and press Allow. Setup for each client:
[sagbot.app/mcp](https://sagbot.app/mcp).

The [SagBot plugin](https://github.com/Sagbot-Apps/sagbot-plugin) bundles the server with a scan, fix and rescan
skill for Claude Code, Codex, GitHub Copilot, Cursor, Gemini CLI, Devin, Antigravity and Kimi Code. In Claude Code:
`/plugin marketplace add Sagbot-Apps/sagbot-plugin`, then `/plugin install sagbot@sagbot`.

Claude Code, for every project, then `/mcp` → `sagbot` → Authenticate:

```bash
claude mcp add --transport http --scope user sagbot https://mcp.sagbot.app/mcp
```

Claude.ai and Claude Desktop: Customize → Connectors → Add custom connector, paste the URL, Sign in now.
ChatGPT: Plugins → Add custom MCP server, Server URL, authentication OAuth.

`https://mcp.sagbot.app/mcp/claude` is the same server, with the same sign-in and tokens, but without
`find_ai_citations`, for the Claude connectors directory. Use `/mcp` to get every tool.

Clients with a config file take the URL alone:

| Client | File | Entry |
|---|---|---|
| Cursor | `~/.cursor/mcp.json` | `{ "mcpServers": { "sagbot": { "url": "https://mcp.sagbot.app/mcp" } } }` |
| Gemini CLI | `~/.gemini/settings.json` | `httpUrl` instead of `url`, then `/mcp auth sagbot` |
| Windsurf | `~/.config/devin/mcp_config.json` | `serverUrl` instead of `url` |
| VS Code (Copilot agent mode) | `.vscode/mcp.json` | `{ "servers": { "sagbot": { "type": "http", "url": "https://mcp.sagbot.app/mcp" } } }` |
| OpenAI Codex CLI | `~/.codex/config.toml` | `[mcp_servers.sagbot]` with `url = "https://mcp.sagbot.app/mcp"`, then `codex mcp login sagbot` |
| Antigravity | `~/.gemini/config/mcp_config.json` | `serverUrl` instead of `url`, then `/mcp` → Authenticate and paste the code back |
| Kiro | `~/.kiro/settings/mcp.json` | `{ "mcpServers": { "sagbot": { "url": "https://mcp.sagbot.app/mcp" } } }`, sign-in opens on connect |
| Amp | `~/.config/amp/settings.json` | `{ "amp.mcpServers": { "sagbot": { "url": "https://mcp.sagbot.app/mcp" } } }`, sign-in opens when Amp starts |
| OpenCode | none, a command | `opencode mcp add sagbot --global --url https://mcp.sagbot.app/mcp`, then `opencode mcp auth sagbot` |
| Grok Build | none, a command | `grok mcp add --transport http sagbot https://mcp.sagbot.app/mcp`, then `/mcps` → `i` |

Connected apps are listed in [API and access](https://sagbot.app/account/credentials), where you can revoke
each one.

For CI, scripts or a client that only sends a header, use a personal API token from the same page (it's shown
once) as `Authorization: Bearer sgb_…`:

```bash
claude mcp add --transport http --scope user sagbot https://mcp.sagbot.app/mcp \
  --header "Authorization: Bearer sgb_…"
```

Token setups for every client are on [sagbot.app/mcp](https://sagbot.app/mcp) under "With a token". Keep the token
out of git: don't add it with `claude mcp add --scope project` (that writes `.mcp.json`) or in a committed config
file.

| Tool | What it does |
|---|---|
| `scan_site` | Scans a domain (`siteType`: `content`, `app` or `shop`; `rescan: true` for a fresh scan) and returns both scores plus every failed or partial check with its fix. `private: true` runs a private scan ($0.085, always fresh, seen only by your account and SagBot admins, never public). `page: true` with a URL that has a path (`example.com/pricing`) scans that one page instead of the homepage; robots.txt, the sitemap, llms.txt and `/.well-known` still come from the site root, and a page scan has no report page. |
| `get_latest_scan` | Returns the newest stored scan of a domain (with `page: true`, of that page; with `private: true`, your account's newest private scan) without scanning. |
| `create_report` | Makes a white-label before/after report of a site for your client (scores before and after, checks fixed and broken, top fixes) with a fresh scan; $1.99, refunded if the scan fails. `dryRun: true` shows the period and price without charging. |
| `find_ai_citations` | Finds the ChatGPT and Google AI Overviews answers that cite or mention a page, a domain or a keyword; up to 10 targets. $0.49 per lookup, the first one free, $0.24 back when nothing is found. Also lists the domains cited alongside, the brands named alongside and the brand's monthly AI search volume. |
| `get_balance` | Returns your prepaid balance in USD and the top-up link. Free. |
| `explain_check` | Explains up to 20 checks by id: what each checks, why it matters, its weight and spec, and a generic fix (example.com stands for your site). Free. |
| `check_ai_answer` | Checks an AI answer you already have (pasted from ChatGPT, Perplexity, Gemini…) for a brand: mentioned or not, its position among the competitors you list, which cited sources are on its domain, and snippets. Plain text matching, no AI call. Free. |

SagBot scans the public site, so deploy your fixes (or use a public preview URL) before you rescan.
Limits: 3 scan calls a minute per account, MCP and Scan API together (stored answers count too; the Scan API's High tier raises its own limit to 30 and leaves MCP at 3); a rescan of the same site within 2 minutes returns the stored
result (for a page scan, of the same page). MCP scans of a site show up in your dashboard marked "via MCP"; scans
of a single page don't. Revoke a connected app or a token any time in API and access.

Cost: scanning your own verified domains is free, with no cap. For other sites, the first 3 new scans a day are
free (shared with the Scan API below); after that each new scan costs $0.06 from your prepaid balance. Stored
results are free to read again.

Tool parameters, output fields, limits and errors: [sagbot.app/docs/mcp](https://sagbot.app/docs/mcp).

## Scan API

The same scan over plain REST, for scripts and CI: `POST https://api.sagbot.app/v1/scan` returns both scores and
every failed or partial check with its fix; `GET /v1/scans/latest` reads the newest stored scan for free. With `page`
set to true (a body field or a query parameter), they scan or read one inner page instead of the homepage. Use the
same personal API token as MCP. Your own verified domains are free; other sites get 3 free new scans a day (shared
with MCP), then $0.06 each. `"private": true` runs a fresh scan seen only by your account and SagBot admins, $0.085, never public; the High rate limit tier (30 scans a minute, $0.035 more per new scan) is switched on [My credentials](https://sagbot.app/account/credentials). Reference with curl examples: [sagbot.app/docs/scan-api](https://sagbot.app/docs/scan-api).

In GitHub CI, the [SagBot AI-readiness scan](https://github.com/marketplace/actions/sagbot-ai-readiness-scan) action
runs it for you: it fails the job when a check that passed before now fails, a score drops under your floor or a
check you require fails, and posts the scores and what changed to the pull request. In GitLab, CircleCI, Buildkite
or any other CI, the same scan and gates run as `npx @sagbot_apps/scan@1.2.0 example.com --min-agent-ready 60`
(Node 22+, token in `SAGBOT_TOKEN`). For client previews, `private: true` (`--private true` with `npx`) runs a private
scan: $0.085, no public report page. Setup for Cloudflare Pages, Vercel, GitLab and production:
[sagbot.app/ci](https://sagbot.app/ci).

```yaml
- uses: Sagbot-Apps/scan-action@v1
  with:
    token: ${{ secrets.SAGBOT_TOKEN }}
    url: ${{ steps.deploy.outputs.deployment-url }} # a public preview, or production after a deploy
    baseline: example.com # production: the "before"
```

## AI visibility API

Ask AI answer engines a question and see whether your brand is mentioned and cited, at what position, next to
which competitors, in what tone (positive, neutral or negative), which URLs they cite, and which other brands ChatGPT
names that aren't on your competitor list: `POST https://api.sagbot.app/v1/check`, then poll
`GET /v1/checks/{id}`. You pay per answer from your prepaid balance: $0.035 (ChatGPT, Google AI Overviews, Gemini,
Google AI Mode, Perplexity) or $0.06 (Claude, ChatGPT API, Gemini API). Reference:
[sagbot.app/docs/visibility-api](https://sagbot.app/docs/visibility-api); OpenAPI:
[api.sagbot.app/openapi.yaml](https://api.sagbot.app/openapi.yaml).

To see where AI already cites a site or one page, use the
[AI citation checker](https://sagbot.app/tools/ai-citation-checker) (signed in; a result can be shared by link) or
`POST https://api.sagbot.app/v1/mentions` (MCP tool `find_ai_citations`). Both return the questions ChatGPT and Google AI Overviews answer with a link to it, with each
answer, the pages cited and how often the question is asked. ChatGPT answers cover 13 countries in their local languages,
elsewhere Google AI Overviews only. $0.49 per lookup; the first one per account is free,
and a lookup that finds nothing gets $0.24 back, so it costs $0.25. Every lookup also lists the domains cited in the
same answers, the brands ChatGPT names alongside, and how often people ask AI about the brand (12 months). Answers
come from a 7-day cache shared by all users, at the same price. Signed in, a whole domain first gets a free card
(totals, top questions and the lists above; 3 new domains a day), with the full lookup one click away.

## Free tools

Need one answer instead of a full scan? Each [free tool](https://sagbot.app/tools) checks one thing about a domain.

| Tool | What it answers |
|---|---|
| [GEO audit](https://sagbot.app/tools/geo-audit) | Can AI search reach, read and cite this site? 14 checks, an Answer-ready score and a fix for each one that fails. |
| [AI prompt research](https://sagbot.app/tools/ai-prompt-finder) | Which questions are people likely to ask AI about this site's field? Signed in, check the first 5 in ChatGPT for free and see which brands it names and which pages it got its answers from, then check whether one of your pages covers a question. |
| [llms.txt checker](https://sagbot.app/tools/llms-txt-checker) | Does this site serve a well-formed `llms.txt` file? |
| [llms.txt generator](https://sagbot.app/tools/llms-txt-generator) | Draft an `llms.txt` from up to 50 of this site's pages, edit it, then copy or download it. |
| [AI bots in robots.txt](https://sagbot.app/tools/ai-bots-robots-checker) | What does this site's `robots.txt` tell AI bots? |
| [robots.txt validator](https://sagbot.app/tools/robots-txt-validator) | Is this `robots.txt` valid, line by line, and which search, AI and SEO crawlers may reach a given URL? |
| [AI crawler log analyzer](https://sagbot.app/tools/ai-crawler-log-analyzer) | Which AI crawlers visit my site, are they genuine, which pages fail for them, and how much of my traffic is AI against people and other bots, day by day? Reads your access log in the browser; nothing is uploaded. |
| [Schema checker](https://sagbot.app/tools/schema-checker) | Is the JSON-LD on this homepage valid? |
| [Schema markup generator](https://sagbot.app/tools/schema-markup-generator) | Build JSON-LD for Organization, LocalBusiness, Product, Article, FAQPage and more, prefilled from a page's own markup, then copy it. |
| [AI-citable chart generator](https://sagbot.app/tools/ai-citable-chart-generator) | Turn CSV or spreadsheet cells into one HTML snippet AI answers can quote: the finding as a title and a summary, an SVG chart, the numbers as a table and Dataset JSON-LD. Runs in the browser; SVG and PNG downloads for social posts. |
| [MCP server tester](https://sagbot.app/tools/mcp-server-tester) | Does this MCP server answer, does it ask for sign-in, and which tools does it list? Takes a server's address or a domain. |
| [WebMCP checker](https://sagbot.app/tools/webmcp-checker) | Does this homepage declare WebMCP tools for AI agents in the browser? |
| [OpenAPI checker](https://sagbot.app/tools/openapi-checker) | Can an AI agent find this site's OpenAPI description, API catalog and JSON errors? |
| [Markdown for agents checker](https://sagbot.app/tools/markdown-for-agents-checker) | Does this homepage answer in Markdown when an AI agent asks for it? |
| [HTTP cache checker](https://sagbot.app/tools/http-cache-checker) | Does this homepage send `Cache-Control` and an `ETag`, and answer 304 when nothing changed? |
| [JSON-LD visualizer](https://sagbot.app/tools/json-ld-visualizer) | Which entities does this page's JSON-LD describe, how do they link, and roughly how may search show them? |
| [Open Page Rank checker](https://sagbot.app/tools/open-page-rank-checker) | What is this domain's Open Page Rank score? |
| [SSL checker](https://sagbot.app/tools/ssl-checker) | What SSL/TLS grade does this site get? |
| [AI agent checkout checker](https://sagbot.app/tools/agent-checkout-checker) | Can AI shopping agents reach this store's checkout, according to a saved check? |
| [Whois lookup](https://sagbot.app/tools/whois-lookup) | Who registered this domain, and when does it expire? |
| [Security headers checker](https://sagbot.app/tools/security-headers-checker) | What HTTP security grade does this site get? |
| [Wayback Machine checker](https://sagbot.app/tools/wayback-checker) | When was this domain first and last archived? |
| [Wikipedia and Wikidata checker](https://sagbot.app/tools/wikipedia-wikidata-checker) | Does Wikidata list this domain as an official website? |
| [Open Graph preview](https://sagbot.app/tools/open-graph-preview) | What card does this page show when someone shares its link, and which tags are missing? |

## Pricing

Scans and free tools stay free. Paid features are pay as you go: top up a prepaid USD balance and pay only for
what runs. No subscription, and the balance doesn't expire. Full details: [sagbot.app/pricing](https://sagbot.app/pricing).
What the same AI visibility job costs with monthly plans, and where a plan is cheaper: [sagbot.app/compare](https://sagbot.app/compare).
It links a page of alternatives, with prices, for nine other AI visibility tools.

| What | Price |
|---|---|
| Website scan, rescan, all free tools | Free (3 scans a day without an account, no daily limit with a free account) |
| [Score monitoring](https://sagbot.app/monitoring): scheduled re-scans of any host of a verified domain (e.g. `example.com` and `dev.example.com`), with an email (and a browser push, if it's on) when its score changes, or when a new bot on the [AI crawler list](https://sagbot.app/ai-crawlers) isn't in its robots.txt while other AI bots are. Weekly, Daily, or Instant (free hourly check of robots.txt, llms.txt and the homepage; a full scan only on change, plus one a week) | $0.10 per scan (about $3 a month daily, $0.43 weekly; Instant about $0.43 for a quiet site) |
| [AI visibility](https://sagbot.app/dashboard/ai-visibility) answer from ChatGPT, Gemini, Perplexity, Google AI Overviews or AI Mode | $0.035 per answer |
| AI visibility answer from Claude, ChatGPT API or Gemini API | $0.06 per answer |
| AI citations lookup: where ChatGPT and Google AI Overviews link to a site or page, on the [AI citation checker](https://sagbot.app/tools/ai-citation-checker), the AI visibility dashboard, the API or MCP | $0.49 per lookup (first one per account free; $0.25 when nothing is found) |
| "Ask about this scan" on any scan report (signed in): a question about a check or the whole scan, answered from that scan's results | $0.02 per question (first one per account free; refunded when no answer comes back) |
| New scan of a site that isn't your verified domain, via the [Scan API](#scan-api) or MCP, after 3 free a day (shared by both; your verified domains are always free) | $0.06 per scan |
| Private scan via the [Scan API](#scan-api) or MCP (`"private": true`): always fresh and paid, no free slot, seen only by your account and SagBot admins | $0.085 per scan |
| High rate limit tier for Scan API scans (30 a minute instead of 3), added to every new scan | +$0.035 per scan |
| [White-label badge](#add-a-score-badge-to-your-site) | $1 per site a month |
| [Site report](https://sagbot.app/agency-reports) for agencies: a white-label, frozen report on any site for your client (scores before and after, fixed and broken checks, top fixes, AI visibility), fresh scan included | $1.99 per report |

**Top up** at [Balance](https://sagbot.app/account/billing): $10, $25 or $50. $10 buys 100 re-scans or
about 285 AI answers. The Balance page shows what you have left, how many days it lasts at your usage, and spend per day, feature
and site. When your balance drops below $5.00, or the amount you set there ($1–$1,000), we email you once until your next top-up. `GET https://api.sagbot.app/v1/balance` (or the MCP tool `get_balance`) reads it for free; a call refused for a low balance returns HTTP 402 with the top-up link. Failed AI engine runs go back to your balance.

**Try AI visibility once for $1.** No balance needed: on [sagbot.app/ai-visibility](https://sagbot.app/ai-visibility)
(or AI visibility in the dashboard) enter your brand, domain, country, language and one question, pay $1 by card, and get answers from five engines
(ChatGPT, Google AI Overviews, Gemini, Google AI Mode, Perplexity), with the other brands ChatGPT named next to
yours; in the dashboard one click adds any of them to your competitors. Engines that fail get one free re-run; if
nothing comes back even then, $1 goes to your balance. The brand and question stay in your dashboard, and
one click under the result repeats the check every week on the same five engines ($0.175 a week, from your balance;
top up first if it's empty). You can also run them again on all engines or on another schedule.

**Full AI visibility report for the US market, $39.99 once until January 31, 2027, then $59.99.** No balance needed: on [ai.sagbot.app](https://ai.sagbot.app/) enter
your website and get a free draft of up to 20 questions buyers ask AI about your market, with your competitors. The
free preview also asks ChatGPT the top 5 questions and shows how many answers named you and which brands, listed or
not, were named instead. Edit the list, pay by card, and the report shows how often ChatGPT, Google AI Overviews,
Google AI Mode, Gemini and Perplexity name you and each competitor (every question asked twice), the other brands
ChatGPT names that you didn't list, the pages ChatGPT and Google AI Overviews
cite, a check of your site and an action plan. The report is in English and asks from the United States; for another country, or in any of the
site's 8 languages, order it on your brand's page in the dashboard.

**Site reports for agencies.** Set your agency's name, logo, colour and contact under Reports in the dashboard, then generate a report on any site from the dashboard, `POST https://api.sagbot.app/v1/reports` or the MCP tool `create_report`. Each report is a web page under your brand with no SagBot name on it, prints to PDF and never changes after it is made. Weekly or monthly schedules continue each report where the last one ended. What a report shows, prices and a live sample: [sagbot.app/agency-reports](https://sagbot.app/agency-reports). API reference: [sagbot.app/docs/scan-api#reports](https://sagbot.app/docs/scan-api#reports).

**Agencies and teams.** Running SagBot on many sites or for clients? Write to
[sales@sagbot.app](mailto:sales@sagbot.app) for a volume discount on large top-ups, payment by invoice, help with
setup, or custom features. API and MCP access, monitoring of many sites and the white-label badge work on any balance.

Prices are in US dollars; taxes may be added at checkout. [Creem](https://creem.io) handles payments as our
Merchant of Record. See the [Terms of service](https://sagbot.app/terms) and the [Refund policy](https://sagbot.app/refund).

## Who is SagBot for?

AI readiness isn't one team's job. Each check lands with whoever owns that part of the site.

| Team | Question SagBot answers | Read |
|---|---|---|
| Developers | Can AI crawlers and agents reach and read my site? | [for/developers.md](for/developers.md) |
| Marketing and PR | Will AI answers recognise and name my brand? | [for/marketing.md](for/marketing.md) |
| SEO teams | Which SEO basics do AI answers still depend on? | [for/seo.md](for/seo.md) |
| Content teams | How do I write pages that AI answers quote? | [for/content.md](for/content.md) |
| Online shops | Can AI shopping agents find my products and check out? | [for/shops.md](for/shops.md) |
| SaaS and API products | Can AI agents discover and connect to my product? | [for/saas.md](for/saas.md) |
| Agencies | What should I fix first on a client's site? | [for/agencies.md](for/agencies.md) |

## Guides

- **[Improve your GEO in seven steps](guides/improve-geo.md)**: how to get your site cited by AI answer engines.
- **[AI visibility: what you can fix, and what you can only track](guides/ai-visibility.md)**: where to spend effort first.
- **[See which AI crawlers really visit your site](guides/ai-crawler-logs.md)**: find your access log, count AI crawler visits, tell real crawlers from fakes.

## FAQ

### What is SagBot?

SagBot is a free AI-readiness checker. Enter a domain and it runs 50 checks, then gives two scores
out of 100: Agent-ready and Answer-ready, with a copy-paste fix for every failing check.

### Why is it called SagBot?

Sag stands for SEO, GEO and AEO, the three parts of the Answer-ready score. Bot is the fetcher that
reads your site when someone runs a scan.

### What is the difference between SEO, GEO and AEO?

SEO (search engine optimization) gets pages indexed and ranked. GEO (generative engine optimization)
makes them easy for generative AI to quote. AEO (answer engine optimization) gives questions direct
answers that assistants can repeat as written.

### Is SagBot free? Do I need an account?

Yes, it's free. Without an account you get 3 new scans a day. A scan of a site that's down (no DNS, a timeout, or a
server error such as HTTP 530) gets no scores and doesn't count toward the 3. A free account adds rescans any time and
keeps your scan history, with the change in both scores since your last scan of each domain. Sign in
with an email code, a passkey, Google or GitHub: there are no passwords. Turn on browser notifications in
Account to get monitor alerts, finished AI visibility runs and security notices (a passkey or sign-in method added
or removed) as push in that browser; on an iPhone, add sagbot.app to the Home Screen first. Free tools stay free with no
account and no daily limit. Scheduled re-scans, AI visibility checks and the white-label badge are paid as
you go from a prepaid balance, with no subscription: see [Pricing](#pricing).

### Can I hide my site's result?

Yes, if you own the site. Sign in, add the `sagbot-verification=…` TXT record SagBot gives you to your
domain's DNS, and hide the site from your dashboard. Visitors then see "The result is hidden by the
owner": no scores on the page, its Markdown version or the share card, and the badge shows `hidden`.
Only you and SagBot admins see the full result, on the site, in the Scan API and in
MCP; anyone else's scan of the site is refused (`site_hidden`) and isn't charged. Make it public again at
any time. SagBot can also hide a site itself, for example for illegal content or a legal request: the
grounds and how to appeal are in the [Terms](https://sagbot.app/terms#hiding).

### Does blocking GPTBot remove my site from ChatGPT search?

No. GPTBot collects training data. ChatGPT search uses OAI-SearchBot, and ChatGPT-User fetches a page
when someone asks about it. The SagBot report shows which of these your `robots.txt` allows.

### Does SagBot check whether ChatGPT already cites my site?

Not the scan: it checks whether AI crawlers can reach your site and whether your pages are easy to quote.
Whether an engine cites you also depends on your site's authority and on what people ask. To see that, use
[AI visibility](https://sagbot.app/dashboard/ai-visibility): ask ChatGPT, Gemini, Perplexity, Google AI
Overviews and others your customers' questions and see whether they mention and cite you. It's paid per answer
([try it once for $1](https://sagbot.app/ai-visibility)), or through the [AI visibility API](#ai-visibility-api).

### Will a scan slow my site down?

No. A scan makes about 31 to 40 small requests, almost all GET and HEAD: robots.txt, the homepage (as HTML, as
Markdown and as a conditional request), up to four sitemaps, llms.txt, a set of /.well-known files, a made-up
404 page, OpenAPI paths and, if your server card names an MCP server, at most three POSTs to it (never a tool call). Each request stops after 8 seconds or 2 MB, and
a finished result is reused for an hour.

### Can a SagBot report appear in Google?

No. Reports are public at their link, but every report page is `noindex`: it asks search engines not to
list it. To take a report down, add the opt-out rule below to your `robots.txt`, then scan your site once.
SagBot doesn't crawl, so the rule takes effect at that scan.

### How do I apply the fixes?

Copy one fix, or all of them as one prompt, paste it into Claude Code, Cursor, Copilot or Codex in your
site's repo, and review the changes before you ship. Fixes are always in English. With a free account,
your coding agent can also scan and fetch the fixes itself: see [Scan from your coding agent (MCP)](#scan-from-your-coding-agent-mcp).

## For site owners: the SagBot fetcher

SagBot visits a site only when someone runs a scan or a free tool on it. No crawling, no schedule.

```http
User-Agent: SagBot/1.0 (+https://sagbot.app/bot)
```

To opt out, add this to your `robots.txt`:

```text
User-agent: SagBot
Disallow: /
```

The opt-out takes effect the next time someone scans your site, so run one scan after adding it: the
opt-out message then replaces the report and your badge shows `not scanned`.

A site-wide `User-agent: *` / `Disallow: /` keeps SagBot out too. Requests are signed with Web Bot Auth;
the public key is at `https://sagbot.app/.well-known/http-message-signatures-directory`.

What it fetches, hard limits, how redirects work and how free tools behave: **[bot.md](bot.md)**.

## Links

- Website: [sagbot.app](https://sagbot.app/)
- How SagBot works: [sagbot.app/bot](https://sagbot.app/bot)
- AI crawler list, with each bot's documented user agents, IP lists and a dated changelog: [sagbot.app/ai-crawlers](https://sagbot.app/ai-crawlers) ([CSV](https://sagbot.app/ai-crawlers.csv))
- AI readiness study, December 2026 edition (7,169 sites, CC BY 4.0): [sagbot.app/research/ai-readiness-2026](https://sagbot.app/research/ai-readiness-2026) ([CSV](https://sagbot.app/research/ai-readiness-2026.csv))
- AI Overview citation study, December 2026 (210 US searches with a Google AI Overview, cited sites vs the rest of the top 10, CC BY 4.0): [sagbot.app/research/ai-overview-citations-2026](https://sagbot.app/research/ai-overview-citations-2026) ([CSV](https://sagbot.app/research/ai-overview-citations-2026.csv))
- Improvements wall, before → after scores of sites rescanned on the current checks, updated every two days: [sagbot.app/improvements](https://sagbot.app/improvements)
- Who it's for: [sagbot.app/for](https://sagbot.app/for)
- Free tools: [sagbot.app/tools](https://sagbot.app/tools)
- How to use the account, step by step with screenshots, in 8 languages: [sagbot.app/help](https://sagbot.app/help)
- Pricing (free scans, pay as you go for paid features): [sagbot.app/pricing](https://sagbot.app/pricing)
- AI visibility without a subscription, compared with monthly plans: [sagbot.app/compare](https://sagbot.app/compare)
- API and MCP docs (English): [sagbot.app/docs](https://sagbot.app/docs) · OpenAPI: [api.sagbot.app/openapi.yaml](https://api.sagbot.app/openapi.yaml)
- Service status (site, API, MCP, checked every minute): [status.sagbot.app](https://status.sagbot.app/)
- Terms: [sagbot.app/terms](https://sagbot.app/terms) · Refunds: [sagbot.app/refund](https://sagbot.app/refund)
- `llms.txt`: [sagbot.app/llms.txt](https://sagbot.app/llms.txt)
- Privacy: [sagbot.app/privacy](https://sagbot.app/privacy)
- Contact: [bot@sagbot.app](mailto:bot@sagbot.app)

Available in English, Ukrainian ([/uk](https://sagbot.app/uk)), Spanish ([/es](https://sagbot.app/es)),
Portuguese ([/pt](https://sagbot.app/pt)), German ([/de](https://sagbot.app/de)),
French ([/fr](https://sagbot.app/fr)), Polish ([/pl](https://sagbot.app/pl)) and Italian ([/it](https://sagbot.app/it)).

Made in Ukraine.

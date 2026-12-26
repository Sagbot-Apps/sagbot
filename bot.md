# SagBot user agent: what it fetches and how to opt out

**SagBot is the fetcher behind [sagbot.app](https://sagbot.app/).** It visits a site when someone
asks for a scan of it or runs a free tool on it, or when the site's verified owner has turned on monitoring. It reads
about 31 to 40 public files (the llms.txt generator: the `<head>` of up to 50 pages) and leaves. No crawling.

[README](README.md) · [Full page on sagbot.app](https://sagbot.app/bot)

## How do I spot SagBot in my logs?

Every request carries this User-Agent:

```http
User-Agent: SagBot/1.0 (+https://sagbot.app/bot)
```

The `robots.txt` token is `SagBot`.

Each request is also signed with [Web Bot Auth](https://developers.cloudflare.com/bots/reference/bot-verification/web-bot-auth/)
(HTTP message signatures, Ed25519): `Signature-Agent: "https://sagbot.app"` plus `Signature-Input` and
`Signature` headers. The public key is at
[`https://sagbot.app/.well-known/http-message-signatures-directory`](https://sagbot.app/.well-known/http-message-signatures-directory),
so you can check a request really comes from SagBot. Cloudflare accepted SagBot in its bot directory in December 2026,
so on sites behind Cloudflare its signed requests are recognised as SagBot.

## What does a scan fetch?

At most these requests, in this order. `robots.txt` comes first and can stop the scan; the rest go out together.

| Request | What it is |
|---|---|
| `GET /robots.txt` | Always the first request. If it opts SagBot out, nothing else is fetched. |
| `GET /` | Your homepage, as HTML, and once more with its own ETag or Last-Modified if it sends one, to see whether it answers 304. |
| `GET /` with `Accept: text/markdown` | Your homepage again, this time asking for Markdown. |
| `GET /sitemap.xml` | The sitemaps listed in `robots.txt` (up to three), then `/sitemap.xml`, until one loads. |
| `GET /llms.txt`, `/llms-full.txt` | Your llms.txt files, if they exist. |
| `GET /.well-known/*` | Agent discovery files such as `api-catalog`, OAuth / OpenID metadata, MCP server cards, `agent-card.json`, `ard.json` and `ai-catalog.json`. |
| `GET` a made-up path, and the same name under `/api/` as JSON | Missing pages should answer 404, and an API's errors should come as JSON. |
| `GET /openapi.json`, `/openapi.yaml`, `/swagger.json` and two more usual paths | OpenAPI descriptions, plus up to three the site names in its API catalog, `Link` header or a `link rel=service-desc` tag in its HTML. |
| `POST` to your MCP server | Only if your server card names one on your site: `initialize` (or `server/discover`) and `tools/list`, to see that it answers and what tools it lists. At most three POSTs, never a tool call. |

If your homepage redirects to another site, SagBot scans that site instead, starting from its
homepage and honouring its `robots.txt`. Every other request stays on the scanned site: redirects
elsewhere are refused. The report stays on the page of the domain you entered and doesn't count as a
scan of the other site: its own page, history and monitors only show scans someone ran for it. A
redirect within the same site (`www` to the apex, a subdomain) moves the report to where it landed.

SagBot never follows links, submits forms, runs JavaScript or reads anything behind a login.

## When does SagBot visit?

When someone runs a scan or a free tool, and, for monitored sites, on a schedule (see below). A finished scan is reused for an hour, so new scans of your site in
that hour don't reach your server. Only a manual rescan fetches again, and at most once every two
minutes.

## Scheduled checks

SagBot visits a site on a schedule only if its owner has verified the domain and turned monitoring on for that host. Every other
site gets no scheduled visits. A monitored site gets:

- an hourly light check (Instant monitoring): three requests (plus any redirects), for `/robots.txt`, `/llms.txt` and the homepage, to
  see whether any of them changed;
- a full scan daily, weekly or when the light check sees a change, about 31 to 40 requests each.

A `robots.txt` that opts SagBot out (see below) limits both to a single `robots.txt` request: SagBot reads it first and fetches nothing else.

## What do the free tools do?

[Free tools](https://sagbot.app/tools) that check your site's own files (`llms.txt`, AI bots, Schema, WebMCP,
OpenAPI, Markdown for agents, HTTP cache) run a normal scan. Other tools read your `robots.txt` first. If it opts SagBot out, the tool stops and doesn't
send your domain anywhere. Otherwise it asks an outside service. Some of those services test your site
from their own servers, so those visits come from them, not from SagBot.

The [Open Graph preview](https://sagbot.app/tools/open-graph-preview) is different: SagBot itself fetches
the page you enter (any path, not only the homepage) and the image its `og:image` tag points to. Before it
requests anything from a host, including every host a redirect leads to, it reads that host's `robots.txt`,
and an opted-out host is not fetched. Its results are not cached, so a check after you fix your tags shows
the new state.

The [robots.txt validator](https://sagbot.app/tools/robots-txt-validator) fetches only `/robots.txt` of
the domain you enter, live and without a cache, so you can re-check right after an edit. Because that file
is where an opt-out lives, it is read even for opted-out sites, and nothing else is fetched. A file you paste
instead is checked in your browser and never sent to SagBot.

The [llms.txt generator](https://sagbot.app/tools/llms-txt-generator) reads your `robots.txt` first: an
opt-out stops it, and if `robots.txt` can't be read it uses only the homepage. Otherwise it reads your
sitemap (or, without one, the links on your homepage) and then the `<head>` of up to 50 pages on the same
host (and its `www.` twin), 6 at a time, skipping paths your `robots.txt` blocks for SagBot. It never reads a
page body or other subdomains. The draft is kept for an hour, so repeat requests don't fetch your site again.

The [MCP server tester](https://sagbot.app/tools/mcp-server-tester) asks the server itself. Someone enters a
server's address or a domain; for a domain, SagBot reads its homepage and server card files, and a card can name a
server on another host. Before the first request to a host it reads that host's `robots.txt`, and an opted-out host is
not asked. Then it sends the MCP handshake and `tools/list`: at most three POSTs to an address and five in a test,
over https only, never a tool call. The result is not stored.

## What are the hard limits?

- GET and HEAD requests, plus the MCP handshake (`initialize` and `notifications/initialized`, or `server/discover`) and `tools/list` as POSTs, never a tool call: at most three in a scan, to the MCP server your server card names, and at most five in the MCP server tester
- Gives up on a request after 8 seconds
- Stops reading a response after 2 MB (Open Graph preview images: counted up to 8 MB, at most 2 MB kept)
- Public hostnames only: no IP addresses, private networks or custom ports
- No `.ru`, `.su`, `.рф` or `.рус` domains, and no redirects onto them

## How do I block SagBot?

Add this to your `robots.txt`:

```text
User-agent: SagBot
Disallow: /
```

SagBot reads `robots.txt` before anything else, so after this it makes no other request to your
site. Anyone who tries to scan your site sees "Couldn't scan example.com: Site opted out of SagBot in robots.txt".

SagBot also follows a site-wide `User-agent: *` group: if it disallows `/`, SagBot stays out. To let
SagBot in anyway, give it its own group:

```text
User-agent: SagBot
Allow: /
```

## Contact

Seeing traffic you didn't expect, or have a question? Email [bot@sagbot.app](mailto:bot@sagbot.app)
with your domain and roughly when the requests happened.

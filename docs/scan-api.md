<!-- Copied from https://sagbot.app/docs/scan-api by scripts/sync-docs.mjs. Edit the page, not this file. -->

# Scan API

Run SagBot's AI-readiness scan over REST, from a script or CI: both scores and every failed or partial check with its fix, in one JSON response.

## Overview

It is the scan behind [sagbot.app](https://sagbot.app/) and the MCP tool `scan_site`. SagBot fetches the public site, so deploy your changes (or use a public preview URL) before you scan again. Site scans you run through the API show up in your Dashboard; scans of a single page and private scans don't.

- Base URL: `https://api.sagbot.app`
- Auth: `Authorization: Bearer sgb_…` ([get a token](https://sagbot.app/docs#token))
- Field names are snake\_case; times are ISO 8601 in UTC.

## Run a scan

**POST** `/v1/scan` synchronous, about 20 s

| Field | Type | Description |
| --- | --- | --- |
| `domain` | string, required | Domain or URL of the live site, such as `example.com` |
| `site_type` | string | `content` (blog, docs, marketing; the default), `app` (SaaS, web app) or `shop` |
| `rescan` | boolean | `true` runs a fresh scan instead of reusing a recent one. Default `false` |
| `page` | boolean | `true` with a URL whose path isn't `/` scans that exact page instead of the homepage (Scan one page). Default `false` |
| `private` | boolean | `true` runs a private scan: always fresh, always paid, visible only to your account and SagBot admins (Private scans). Default `false` |

```bash
curl -X POST https://api.sagbot.app/v1/scan \
  -H "Authorization: Bearer $SAGBOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "domain": "example.com", "site_type": "content", "rescan": false }'
```

**Recent results are reused.** If the same site and type were scanned in the last 60 minutes (5 minutes when that scan didn't complete), you get the stored result with `cached: true`, for free. With `rescan: true` SagBot scans again, at most once per site every 2 minutes; inside that window you get the site's newest stored scan and `rescan_in_seconds`. That scan may be of another `site_type`, so check the `site_type` in the response. For a page scan, both count per page and site type.

Every `POST` counts toward your scan calls a minute, cached answers included: 3 on the Standard tier, 30 on High (Rate limit tiers).

## Response

`200` with the scan. Fix texts are shortened here:

```json
{
  "host": "example.com",
  "site_type": "content",
  "scanned_at": "2026-11-17T09:41:07.000Z",
  "cached": false,
  "complete": true,
  "scores": { "agent_ready": 62, "answer_ready": 71 },
  "fixes": [
    {
      "id": "agent-llms-txt",
      "title": "llms.txt",
      "status": "fail",
      "fix": "https://example.com/llms.txt returns HTTP 404. Serve /llms.txt as plain text or Markdown: an H1 with the site name, …"
    },
    {
      "id": "seo-canonical",
      "title": "Canonical URL",
      "status": "fail",
      "fix": "The homepage of example.com has no canonical link. Add exactly one absolute <link rel=\"canonical\"> in <head> …"
    }
  ],
  "could_not_verify": [{ "id": "agent-mcp-card", "title": "MCP server card" }],
  "advice": [
    {
      "id": "agent-search",
      "title": "Search for agents",
      "level": "advice",
      "fix": "https://example.com has no search endpoint for agents at /.well-known/search. …"
    }
  ],
  "counts": { "pass": 31, "info": 4, "na": 3 },
  "report": "https://sagbot.app/d/example.com",
  "cost_usd": 0.06
}
```

| Field | Description |
| --- | --- |
| `host` | The host that was scanned, after redirects |
| `path` | Page scans only: the path and query scanned, such as `/pricing` |
| `url` | Page scans only: the URL scanned, after same-site redirects |
| `site_type` | `content`, `app` or `shop` |
| `scanned_at` | When the scan ran |
| `cached` | `true` for a stored result; never charged |
| `rescan_in_seconds` | Only after `rescan: true` inside the 2-minute window: seconds until a fresh scan is possible |
| `complete` | `false` when the site couldn't be fully scanned (down, blocked, opted out) |
| `fail_reason` | Only when `complete` is `false`: why |
| `scores` | `agent_ready` and `answer_ready`, 0 to 100, or `null` when there is nothing to score |
| `fixes` | Every failed or partial check, highest impact first: `id`, `title`, `status` (`fail` or `partial`) and `fix`, instructions written for a coding agent |
| `could_not_verify` | Checks SagBot couldn't decide (`id`, `title`) |
| `advice` | Advice checks, which never change a score and aren't in `fixes`: `id`, `title`, `level` (`found`: there and working, `warn`: there but broken, `advice`: not there yet) and, for `warn` and `advice`, `fix` |
| `counts` | How many checks passed (`pass`), are informational (`info`) or don't apply (`na`) |
| `report` | The public report page on sagbot.app. Not on a page scan or a private scan, which have none |
| `cost_usd` | What this call cost: the price from What a scan costs, such as `0` or `0.06`. `POST` only |

Headers: `X-Cost-USD` on every scan; `X-Balance-USD` when the call was paid. Both are decimal strings with six places.

```http
HTTP/2 200
content-type: application/json
x-cost-usd: 0.060000
x-balance-usd: 9.940000
```

## Read the latest scan

**GET** `/v1/scans/latest?domain=…&site_type=…&page=…` free

Returns the newest stored scan of a site and type, complete or not, without scanning. It is free and doesn't count toward the scan calls a minute. `site_type` defaults to `content`. With `page=true` and a URL with a path as `domain`, it returns the newest scan of that page. The body is the scan above, without `cost_usd`, and `cached` is always `true`. No scan yet: `404` `no_scans_for_host`.

```bash
curl "https://api.sagbot.app/v1/scans/latest?domain=example.com&site_type=content" \
  -H "Authorization: Bearer $SAGBOT_TOKEN"
```

With `private=true` it returns the newest private scan of the site that your account ran, also free. It never returns a public scan, and a public call never returns a private one (Private scans).

## Scan one page

To scan an inner page instead of the homepage, send its URL as `domain` with `page: true`. The page checks run on that URL, and robots.txt, the sitemap, llms.txt and `/.well-known` files come from the site root. robots.txt and the SagBot opt-out are read for the page's path, nothing robots.txt disallows for SagBot is requested, and a redirect to another site isn't followed. The three site identity checks (`geo-entity`, `geo-sameas`, `geo-entity-name`) are n/a on an inner page.

```bash
curl -X POST https://api.sagbot.app/v1/scan \
  -H "Authorization: Bearer $SAGBOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "domain": "https://example.com/pricing", "page": true }'
```

- The response has `path` and `url`, and no `report`: a page scan has no report page. It isn't added to your Dashboard and gets no monitors or badges.
- Reuse and the 2-minute rescan window count per page and site type. `www.` and the bare domain are the same page.
- Prices and limits are those of a site scan.
- Without `page`, a URL with a path scans the site, as before. `page: true` on `/` does too.
- `page` takes `true` or `1`, `false` or `0`, in any case; absent, `null` or empty means `false`. Anything else is `400` `invalid_request`. The same goes for `page` on `GET /v1/scans/latest`.

## Private scans

Send `private: true` with `POST /v1/scan` to keep the result off every public surface. It never gets a page on `sagbot.app/d/`, a badge or a share card, it never enters the shared cache, and it doesn't show in your Dashboard. The scan itself still fetches the site like any other, so the site can see the requests.

```bash
curl -X POST https://api.sagbot.app/v1/scan \
  -H "Authorization: Bearer $SAGBOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "domain": "client.com", "private": true }'
```

- Only your account and SagBot admins can see it.
- It is always a fresh scan and always paid: $0.085. It doesn't use one of the day's 3 free scans, and your own verified domains get no discount.
- Send an `Idempotency-Key` with it: without one, every retry is a new paid scan.
- The response is the scan above, without `report`.
- Read it again, free, with `GET /v1/scans/latest?domain=…&private=true`. It returns your account's newest private scan of that site.
- Other people's scans of the same domain stay public. A site's owner, or an agency with access to the client's DNS, can [verify the domain with a DNS TXT record and hide it](https://sagbot.app/terms#hiding).
- The MCP tools take it too: `scan_site` and `get_latest_scan` accept `private: true`, with the same price and rules ([MCP reference](https://sagbot.app/docs/mcp)). The High tier is REST only.
- In CI, set `private: true` in the GitHub Action, or pass `--private true` to the command. Both need version 1.2.0 or newer: older versions of the action ignore `private` and scan publicly.

```bash
curl "https://api.sagbot.app/v1/scans/latest?domain=client.com&private=true" \
  -H "Authorization: Bearer $SAGBOT_TOKEN"
```

## What a scan costs

| Scan | Standard | High |
| --- | --- | --- |
| Stored result (`cached: true`) | free | free |
| New scan in a free slot, or of your own verified domain | free | $0.035 |
| Each further new scan of another site | $0.06 | $0.095 |
| Private scan | $0.085 | $0.12 |

- A stored result (`cached: true`) is free.
- Scans of your own verified domains are free, with no cap, unless the domain redirects to another site.
- Other sites: the first 3 new scans a day (UTC) are free, shared with the MCP server. Each further one costs $0.06 from your balance.
- A scan that ends with `complete: false` (the site was down or blocked us) still counts and is charged.
- A scan that fails on our side, or is cut off, costs no money: you pay only once the result is stored. It still counts toward the day's 3 free scans, except a private scan, which never uses one, and a scan that failed and was sent with an `Idempotency-Key`.

When a paid scan finds the balance short, the call returns `402` with your balance in `X-Balance-USD` and the top-up page in `top_up_url`. Check the balance for free first with [`GET /v1/balance`](https://sagbot.app/docs#pricing).

```json
{
  "error": {
    "code": "insufficient_balance",
    "message": "Today's 3 free scans of other sites are used. Each further scan costs $0.06 from your balance: top up at https://sagbot.app/account/billing. Scans of your own verified domains are free, unless the domain redirects to another site.",
    "request_id": "8e4f1c2a3b5d6e7f-FRA",
    "top_up_url": "https://sagbot.app/account/billing"
  }
}
```

## Rate limit tiers

REST scans come in two tiers. **Standard** is the default: 3 `POST /v1/scan` calls a minute. **High** allows 30 a minute and adds $0.035 to every new scan; cached results stay free. Switch the tier on [sagbot.app/account/credentials](https://sagbot.app/account/credentials). It applies from your next request, and you can switch back at any time. MCP `scan_site` keeps 3 a minute and today's prices on either tier.

## GitHub Action

On GitHub, the [SagBot AI-readiness scan](https://github.com/marketplace/actions/sagbot-ai-readiness-scan?ref=sagbot.app) action runs the scan for you. It fails the job when a check that passed in the baseline scan now fails, a score drops under your floor or a check you require fails, and writes the scores, what got worse and what got fixed to the job summary and one pull request comment. Timeouts and the 2-minute rescan window are handled for you.

```yaml
on: pull_request
permissions:
  contents: read
  pull-requests: write # the PR comment
jobs:
  sagbot:
    runs-on: ubuntu-latest
    steps:
      # … deploy a public preview first and expose its URL
      - uses: Sagbot-Apps/scan-action@v1
        with:
          token: ${{ secrets.SAGBOT_TOKEN }}
          url: ${{ steps.deploy.outputs.deployment-url }}
          baseline: example.com # production: the "before"
          min-agent-ready: 60
```

Setup for Cloudflare Pages, Vercel and production: [sagbot.app/ci](https://sagbot.app/ci). Every input: [the action's README](https://github.com/Sagbot-Apps/scan-action?ref=sagbot.app#readme).

On GitLab or any other CI with Node 22 or newer, `npx @sagbot_apps/scan@1.2.0 example.com` runs the same scan with the same gates. It reads the token from `SAGBOT_TOKEN`.

## Timeouts in scripts and CI

Send an `Idempotency-Key` header (1 to 64 characters, your own id for this scan) with `POST /v1/scan` to retry safely: the same request with the same key returns the same scan and is never charged twice. `cost_usd` and `X-Cost-USD` repeat the price of the first request.

- While the first request still runs, the repeat gets `409` `in_progress`. Repeat it in half a minute.
- A scan that failed on our side, or got a `402`, frees the key: send the same one again.
- Use a new key for every new scan. An old key keeps returning its old scan, even with `rescan: true`.
- The key counts for one host as you send it (`www.` is another one), page, `site_type` and `private` setting. The same key with another of these is another scan. Keys of MCP calls are separate.
- A stored result (`cached: true`) is free and doesn't use the key: the same key can still start a scan later.

Without a key, don't post again after a timeout: the scan finishes anyway. Read it with `GET /v1/scans/latest` and compare `scanned_at`:

```bash
# Scan. On a timeout (curl exit 28) read the stored result instead of posting again;
# on an HTTP error (402, 429, 5xx) print it and fail the job.
curl -sS --fail-with-body --max-time 90 -X POST https://api.sagbot.app/v1/scan \
  -H "Authorization: Bearer $SAGBOT_TOKEN" -H "Content-Type: application/json" \
  -d '{ "domain": "example.com" }' > scan.json && rc=0 || rc=$?   # works under set -e (GitHub Actions)
if [ $rc -eq 28 ]; then
  sleep 30
  curl -sS --fail-with-body "https://api.sagbot.app/v1/scans/latest?domain=example.com" \
    -H "Authorization: Bearer $SAGBOT_TOKEN" > scan.json || exit 1
elif [ $rc -ne 0 ]; then
  cat scan.json; exit 1
fi

jq '{ scanned_at, scores }' scan.json
```

## Site reports

A report is a before/after page about one site for your client, under your agency's brand: Agent-ready, Answer-ready, SEO, GEO and AEO scores at the start and end of a period, the checks fixed and broken in between, and the top 5 fixes left. Set up your brand (name, logo, colour, contact) at [Dashboard → Reports](https://sagbot.app/dashboard/reports) first; without it every call answers `409` `brand_required`.

**POST** `/v1/reports` synchronous, about 20 s, $1.99

| Field | Type | Description |
| --- | --- | --- |
| `domain` | string, required | Domain or URL of the live site |
| `site_type` | string | `content` (the default), `app` or `shop` |
| `locale` | string | Language of the report: `en`, `uk`, `es`, `pt`, `de`, `fr`, `pl` or `it`. Default your account's language |
| `period_from` | string | Start of the period, an ISO date such as `2026-10-01`. Default the end of your previous report of the site, else 30 days ago. The period ends now |
| `note` | string | A note for your client, up to 1,000 characters, shown at the end of the report |
| `dry_run` | boolean | `true` returns a preview and charges nothing. Default `false` |

```bash
curl -X POST https://api.sagbot.app/v1/reports \
  -H "Authorization: Bearer $SAGBOT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "domain": "client.com", "locale": "en", "note": "Robots.txt is next." }'
```

Send an `Idempotency-Key` header (1 to 64 characters, your own id for this report) to retry safely: a repeat with the same key returns the same report and is never charged twice. While the first request still runs, the repeat gets `409` `in_progress`. If the report failed and was refunded, retry with a new key.

The report runs a fresh scan of the site and compares it with the newest complete scan from the start of the period (else the earliest one inside it). With neither, it is a `baseline` report: today's state, with no changes to compare. Check first with `dry_run`. A `201` returns the report, with `X-Cost-USD` and `X-Balance-USD`:

```http
HTTP/2 201
x-cost-usd: 1.990000
x-balance-usd: 8.010000

{
  "id": "Q7mK2pX9vLc4Rt8B",
  "url": "https://sagbot.app/report/Q7mK2pX9vLc4Rt8B",
  "kind": "delta",
  "host": "client.com",
  "site_type": "content",
  "locale": "en",
  "period_from": "2026-10-24T09:00:00.000Z",
  "period_to": "2026-11-23T09:12:40.000Z",
  "created_at": "2026-11-23T09:12:40.000Z",
  "cost_usd": 1.99
}
```

| Field | Description |
| --- | --- |
| `id` | The report's id, 16 letters and digits |
| `url` | The page to send your client. It shows only your brand. On your own subdomain when you have an active one, else on sagbot.app |
| `kind` | `delta` (before and after) or `baseline` |
| `host` | The host that was scanned, after redirects |
| `site_type`, `locale` | As sent, or their defaults |
| `period_from`, `period_to` | The period the report covers |
| `created_at` | When the report was made |
| `cost_usd` | `1.99`. `POST` only |

With `dry_run: true` you get `200` with what the report would be, without a scan or a charge:

```json
{
  "host": "client.com",
  "kind": "baseline",
  "period_from": "2026-10-24T09:12:40.000Z",
  "period_to": "2026-11-23T09:12:40.000Z",
  "price_usd": 1.99,
  "balance_usd": 10
}
```

### List and read reports

**GET** `/v1/reports?domain=…&before=…` free

Your reports, newest first, 50 a page: `{ "reports": [ … ], "next": "…" }`. Each item has the fields above, without `cost_usd`. `domain` filters to one site. When `next` isn't `null`, pass it as `before` for the next page.

**GET** `/v1/reports/:id` free

One of your reports, plus `snapshot`: everything the page shows (scores, fixed and broken checks, top fixes, AI visibility when you track the site's brand), frozen when the report was made. The snapshot keeps its stored form, in camelCase with `v: 1`. Another account's report, or an unknown id, gives `404` `not_found`.

### Price

- $1.99 per report from your balance, the fresh scan included. It doesn't use the day's 3 free scans and isn't limited by them.
- If the scan fails or the site opted out of SagBot, the $1.99 is refunded and no report is stored.
- Up to 10 reports a minute per account.

### Report errors

| Status | `code` | When |
| --- | --- | --- |
| 400 | `invalid_input` | Unreadable `domain`, unknown `site_type` or `locale`, a bad `period_from`, or a `note` over 1,000 characters |
| 402 | `insufficient_balance` | The balance is under $1.99; nothing is scanned or charged. Your balance is in `X-Balance-USD`, the top-up page in `top_up_url` |
| 403 | `site_hidden` | The site is [hidden](https://sagbot.app/terms#hiding) and you aren't its verified owner. Not charged |
| 403 | `site_opted_out` | The site opted out of SagBot. Refunded |
| 404 | `not_found` | `GET /v1/reports/:id`: no such report of yours |
| 409 | `brand_required` | No agency brand yet |
| 409 | `in_progress` | A report with the same `Idempotency-Key` is still being made; retry in a minute |
| 422 | `scan_failed` | The fresh scan didn't complete (no DNS, timeout, server error). Refunded |
| 429 | `rate_limited` | More than 10 reports a minute on your account |

## Errors

Errors use the [shared shape](https://sagbot.app/docs#errors) `{ "error": { "code", "message", "request_id" } }`, plus `top_up_url` on a `402`.

| Status | `code` | When |
| --- | --- | --- |
| 400 | `invalid_request` | Missing, too long or unreadable `domain`, an unknown `site_type`, a `page` that isn't `true`, `false`, `1` or `0`, or an `Idempotency-Key` over 64 characters |
| 401 | `unauthorized` | Missing, unknown or revoked token |
| 402 | `insufficient_balance` | The balance is under the price of the scan ($0.06 once today's free scans are used, $0.085 for a private scan, more on High); top up at `top_up_url` |
| 403 | `site_hidden` | The site's results are [hidden](https://sagbot.app/terms#hiding) by its owner or SagBot and you aren't its verified owner. Not charged |
| 404 | `no_scans_for_host` | `GET /v1/scans/latest` only: nothing stored for that site (or page) and type |
| 409 | `in_progress` | A scan with the same `Idempotency-Key` is still running; repeat the request in half a minute. Not charged |
| 413 | `body_too_large` | Body over 16 KB |
| 429 | `rate_limited` | More than 3 `POST /v1/scan` calls a minute on the Standard tier (cached answers and MCP `scan_site` calls included) or 30 on High, or 60 requests a minute from your IP |
| 502 | `upstream_error` | `POST /v1/scan` or `GET /v1/scans/latest` with `private`: "Private scan unavailable, nothing was published". The answer couldn't be confirmed private, so nothing is returned. Retry later |

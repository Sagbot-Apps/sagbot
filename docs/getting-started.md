<!-- Copied from https://sagbot.app/docs by scripts/sync-docs.mjs. Edit the page, not this file. -->

# SagBot API and MCP docs

Scan sites for AI readiness and check what AI answer engines say about a brand from your own code, CI or coding agent. One token works everywhere.

## What you can call

| Surface | Endpoint | What it does |
| --- | --- | --- |
| [Scan API](https://sagbot.app/docs/scan-api) | `https://api.sagbot.app` | Runs SagBot's AI-readiness scan: Agent-ready and Answer-ready scores and every fix. REST, synchronous. |
| [AI visibility API](https://sagbot.app/docs/visibility-api) | `https://api.sagbot.app` | Asks AI answer engines a question and reports whether a brand is mentioned and cited. REST, queued. |
| [MCP server](https://sagbot.app/docs/mcp) | `https://mcp.sagbot.app/mcp` | Scans, client reports, AI citation lookups, your balance, check explanations and AI answer checks, as tools for coding agents (Claude Code, Cursor, Codex, VS Code and others). |

## Get a token

1. Sign in to SagBot (a free account) and open [Account → API and access](https://sagbot.app/account/credentials).
2. Create a personal API token. It starts with `sgb_` and is shown once, so copy it then.
3. Keep it in a secret store or an environment variable, for example `SAGBOT_TOKEN`, never in a committed file.

The same token works for the Scan API, the AI visibility API and the MCP server. Revoke it on the same page at any time; a revoked token is refused at once.

## Authentication

Send the token as a bearer token on every request:

```bash
curl "https://api.sagbot.app/v1/usage?days=7" \
  -H "Authorization: Bearer $SAGBOT_TOKEN"
```

`GET /v1/engines`, `GET /v1/health` and `GET /openapi.yaml` need no token. A missing, unknown or revoked token gets `401` (`unauthorized`).

## Pricing

Paid calls draw on a prepaid USD balance: top up $10, $25 or $50 at [Account → Balance](https://sagbot.app/account/billing). No subscription, and the balance doesn't expire.

| What | Price |
| --- | --- |
| Scan of your own verified domain (REST or MCP) | Free |
| Stored scan result (cached, or read with `GET /v1/scans/latest`) | Free |
| New scan of any other site: the first 3 a day (UTC), REST and MCP together | Free |
| Each further new scan of another site | $0.06 |
| Private scan (REST and MCP, `"private": true`): always fresh, seen only by your account | $0.085 |
| High rate limit tier (REST only): 30 scans a minute, added to every new scan | +$0.035 |
| AI visibility answer: ChatGPT, Google AI Overviews, Gemini, Google AI Mode, Perplexity | $0.035 |
| AI visibility answer: Claude, ChatGPT API, Gemini API (web search on) | $0.06 |
| Site report (`POST /v1/reports` or the MCP tool `create_report`), its fresh scan included; refunded if the scan fails | $1.99 |
| AI citation lookup (`POST /v1/mentions` or the MCP tool `find_ai_citations`): your first one is free, and a lookup that finds nothing gets $0.24 back | $0.49 |
| Check explanations and checks of an AI answer you bring (the MCP tools `explain_check` and `check_ai_answer`) | Free |

Paid responses carry two headers: `X-Cost-USD` (what the call cost) and `X-Balance-USD` (your balance after it), both as decimal strings with six places, such as `0.060000`. Failed AI engine answers are refunded automatically. All prices: [Pricing](https://sagbot.app/pricing).

Read the balance for free before a paid call: `GET /v1/balance` answers `{ "balance_usd": 9.89 }` with `X-Balance-USD`, and the MCP tool `get_balance` returns the same balance.

## Rate limits

| Limit | Applies to |
| --- | --- |
| 3 a minute per account (Standard tier) | Scan calls: `POST /v1/scan` and the MCP tool `scan_site`, counted together, cached answers included |
| 30 a minute per account (High tier) | `POST /v1/scan` only, switched on at [sagbot.app/account/credentials](https://sagbot.app/account/credentials); `scan_site` stays at 3 |
| 10 a minute per token | Paid AI visibility checks (`POST /v1/check` without `dry_run`) |
| 10 a minute per account | Site reports: `POST /v1/reports` and the MCP tool `create_report`, counted together, previews (`dry_run`) not counted |
| 10 a minute per account | AI citation lookups: `POST /v1/mentions` without `dry_run`; the MCP tool `find_ai_citations` has its own 10 a minute |
| 60 a minute per IP address | Authenticated requests to `api.sagbot.app` |
| 60 a minute per account | Requests to `mcp.sagbot.app`; with a personal token, also 60 a minute per IP address. The only limit on `get_balance`, `explain_check` and `check_ai_answer`. |

Over a limit, the REST API answers `429` (`rate_limited`). Wait the number of seconds in its `Retry-After` header and retry.

## Errors

Every REST error has the same shape: a stable `code` to branch on, a `message` for people and a `request_id` to quote to support (the Cloudflare Ray ID, also sent as `X-Request-Id`). A `402` adds `top_up_url`.

```json
{
  "error": {
    "code": "insufficient_balance",
    "message": "This check costs $0.210000",
    "request_id": "8e4f1c2a3b5d6e7f-FRA",
    "top_up_url": "https://sagbot.app/account/billing"
  }
}
```

| Status | `code` | Meaning |
| --- | --- | --- |
| 400 | `invalid_request` | Bad body or parameter; the message says which |
| 401 | `unauthorized` | Missing, unknown or revoked token |
| 402 | `insufficient_balance` | The call costs more than your balance; `X-Balance-USD` shows what is left, `top_up_url` where to top up |
| 403 | `site_hidden` | The site's results are [hidden](https://sagbot.app/terms#hiding) by its owner or SagBot and you aren't its verified owner. Not charged |
| 404 | `not_found` | Unknown endpoint or check id, or a check that isn't yours |
| 404 | `no_scans_for_host` | `GET /v1/scans/latest`: no stored scan of that site and type |
| 413 | `body_too_large` | Request body over 16 KB |
| 429 | `rate_limited` | Too many requests; see Rate limits |
| 500 | `internal` | Something went wrong on our side |

The MCP server reports errors the MCP way: a tool result with `isError: true` and the message as text; a balance-too-low message ends with the request id.

## Timeouts and retries

Send an `Idempotency-Key` header with every paid `POST`: `/v1/scan`, `/v1/check`, `/v1/mentions` and `/v1/reports`. A retry with the same key returns the same result and is never charged twice.

A scan finishes its requests within 20 seconds; give the request a timeout of at least 90 seconds to leave headroom. Without a key, don't post a scan again after a timeout: a second `POST` can start another scan and be charged again. The first one still finishes and is stored. Read it with `GET /v1/scans/latest`, which is free.

How the key works for each call: [scans](https://sagbot.app/docs/scan-api#timeouts), [reports](https://sagbot.app/docs/scan-api#reports), [checks and lookups](https://sagbot.app/docs/visibility-api#check).

## Versions and deprecation

The version is in the path: every REST endpoint starts with `/v1`. Within `/v1` we only add: new endpoints, optional parameters, response fields and error codes. Ignore fields you don't know.

A change that would break your code, such as removing or renaming an endpoint or a field, is announced in this section at least 90 days before the old form stops working. During that time the old endpoint keeps working, and its answers carry two headers: `Deprecation` (since when it is deprecated) and `Sunset` (the date it stops).

Two things can change sooner: an AI engine, when its provider closes access (`GET /v1/engines` lists the current ones), and anything that has to be fixed for security. MCP tools have no version: your client reads the current list each time it connects.

Nothing is deprecated now.

## OpenAPI

The REST API is described in [openapi.yaml](https://api.sagbot.app/openapi.yaml) (OpenAPI 3.1), for client generators, Postman or your coding agent.

```bash
curl -O https://api.sagbot.app/openapi.yaml
```

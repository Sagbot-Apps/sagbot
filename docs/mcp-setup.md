<!-- Copied from https://sagbot.app/mcp by scripts/sync-docs.mjs. Edit the page, not this file. -->

# Connect the SagBot MCP server

Server URL: `https://mcp.sagbot.app/mcp` (Streamable HTTP). Sign in from the client, or send a personal API token.

## Install the plugin

Adds a scan, fix and rescan routine to your agent, with sign-in. In Claude Code:

```text
/plugin marketplace add Sagbot-Apps/sagbot-plugin
/plugin install sagbot@sagbot
```

Other agents: [install steps in the repository](https://github.com/Sagbot-Apps/sagbot-plugin?ref=sagbot.app).

## Claude Code

Run this in a terminal. It adds SagBot for all your projects, with no token:

```bash
claude mcp add --transport http --scope user sagbot https://mcp.sagbot.app/mcp
```

Then, in Claude Code, run /mcp, pick sagbot and choose Authenticate. Your browser opens SagBot: sign in and press Allow.

Check: `claude mcp list` should show sagbot ✔ Connected.

**With a token (CI, scripts)**

Run this in a terminal. It adds SagBot for all your projects:

```bash
claude mcp add --transport http --scope user sagbot https://mcp.sagbot.app/mcp --header "Authorization: Bearer sgb_…"
```

Don’t add it with --scope project: that writes the token into .mcp.json, which usually gets committed. The command also stays in your shell history: clear it, or start the line with a space (bash HISTCONTROL=ignorespace, zsh setopt HIST\_IGNORE\_SPACE).

Check: `claude mcp list` should show sagbot ✔ Connected. In Claude Code, /mcp shows it too.

## Claude.ai / Claude Desktop

In Claude (claude.ai or Claude Desktop): Customize → Connectors → + Add → Add custom connector. Name it SagBot and paste this URL:

```text
https://mcp.sagbot.app/mcp
```

Choose Sign in now, then Add. Claude opens SagBot: sign in and press Allow. On Team and Enterprise plans an owner adds it under Organization settings → Connectors first.

Check: in a chat, + → Connectors lists SagBot, switched on.

## ChatGPT

In ChatGPT on the web: Plugins → + → Add custom MCP server. Under Connection pick Server URL and paste:

```text
https://mcp.sagbot.app/mcp
```

Set authentication to OAuth, confirm and create it. ChatGPT opens SagBot: sign in and press Allow. Custom MCP servers need a plan that allows them (Business, Enterprise, Edu or Pro).

Check: in a chat, type @ and pick SagBot.

## Cursor

Add this to `~/.cursor/mcp.json` (all projects). If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "url": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

Cursor registers itself with SagBot. When sagbot shows it needs a login, click it: your browser opens SagBot, sign in and press Allow.

Check: sagbot shows, switched on, in Cursor’s MCP settings. If it doesn’t connect, Output → MCP Logs says why.

**With a token (CI, scripts)**

Add this to `~/.cursor/mcp.json` (all projects). If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "url": "https://mcp.sagbot.app/mcp",
      "headers": {
        "Authorization": "Bearer sgb_…"
      }
    }
  }
}
```

Keep it in the file in your home folder. A project’s .cursor/mcp.json holding the token belongs in .gitignore.

Check: sagbot shows, switched on, in Cursor’s MCP settings. If it doesn’t connect, Output → MCP Logs says why.

## OpenAI Codex CLI

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.sagbot]
url = "https://mcp.sagbot.app/mcp"
```

Then run `codex mcp login sagbot`: your browser opens SagBot, sign in and press Allow.

Check: `codex mcp list` lists sagbot. In Codex, /mcp shows its tools.

**With a token (CI, scripts)**

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.sagbot]
url = "https://mcp.sagbot.app/mcp"
bearer_token_env_var = "SAGBOT_TOKEN"
```

Codex reads the token from the SAGBOT\_TOKEN environment variable. Put this line in a file outside any repository, such as ~/.config/sagbot.env (chmod 600), add source ~/.config/sagbot.env to your shell profile and open a new terminal:

```bash
export SAGBOT_TOKEN="sgb_…"
```

The token isn’t in config.toml. Keep the export line out of anything you commit: a dotfiles repository, .envrc or a project .env.

Check: `codex mcp list` lists sagbot. In Codex, /mcp shows its tools.

## Gemini CLI

Add this to `~/.gemini/settings.json`. If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "httpUrl": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

Then, in Gemini CLI, run `/mcp auth sagbot`: your browser opens SagBot, sign in and press Allow.

Check: `gemini mcp list` shows sagbot as Connected.

**With a token (CI, scripts)**

Add this to `~/.gemini/settings.json`. If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "httpUrl": "https://mcp.sagbot.app/mcp",
      "headers": {
        "Authorization": "Bearer sgb_…"
      }
    }
  }
}
```

Use the file in your home folder, not a project’s .gemini/settings.json, which may get committed.

Check: `gemini mcp list` shows sagbot as Connected. In Gemini CLI, /mcp lists its tools.

## VS Code (Copilot agent mode)

Add this to `.vscode/mcp.json` in your project, or to your user mcp.json (Command Palette → MCP: Open User Configuration):

```json
{
  "servers": {
    "sagbot": {
      "type": "http",
      "url": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

When the server starts, VS Code asks to sign in: allow it, sign in to SagBot in your browser and press Allow.

Check: Command Palette → MCP: List Servers shows sagbot running.

**With a token (CI, scripts)**

Add this to `.vscode/mcp.json` in your project, or to your user mcp.json (Command Palette → MCP: Open User Configuration):

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "sagbot-token",
      "description": "SagBot token",
      "password": true
    }
  ],
  "servers": {
    "sagbot": {
      "type": "http",
      "url": "https://mcp.sagbot.app/mcp",
      "headers": {
        "Authorization": "Bearer ${input:sagbot-token}"
      }
    }
  }
}
```

There’s no token in the file: VS Code asks for it the first time the server starts and stores it securely. Paste this when it asks:

```text
sgb_…
```

The file is safe to commit: it holds no token.

Check: Command Palette → MCP: List Servers shows sagbot running. In Chat, agent mode lists its tools.

## Windsurf

Add this to `~/.config/devin/mcp_config.json`. To be sure you open the right one, use Cascade’s MCP menu → Open MCP config file. If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "serverUrl": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

Press refresh in Cascade’s MCP settings. When sagbot shows Needs authentication, press Authenticate, sign in to SagBot in your browser and press Allow.

Check: sagbot shows with its tools in Cascade’s MCP settings.

**With a token (CI, scripts)**

Add this to `~/.config/devin/mcp_config.json` (older Windsurf builds: ~/.codeium/windsurf/mcp\_config.json). To be sure you open the right one, use Cascade’s MCP menu → Open MCP config file. If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "serverUrl": "https://mcp.sagbot.app/mcp",
      "headers": {
        "Authorization": "Bearer sgb_…"
      }
    }
  }
}
```

The file is in your home folder, outside your projects. Don’t copy it into a repository.

Check: after saving, press refresh in Cascade’s MCP settings. sagbot shows with its tools.

## Antigravity

Add this to `~/.gemini/config/mcp_config.json` (all projects; in the Antigravity IDE: … → MCP Servers → Manage MCP Servers → View raw config). If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "serverUrl": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

Then, in Antigravity CLI, run `/mcp`, pick sagbot marked \[Auth Needed\] and choose Authenticate (in the app: MCP Servers → Authenticate). Sign in to SagBot in your browser, press Allow and paste the code from the page that opens into Antigravity.

Check: `agy mcp list` shows sagbot. In Antigravity CLI, /mcp marks it ✓ \[Authed\].

## OpenCode

Run this in a terminal. It adds SagBot for all your projects, with no token:

```bash
opencode mcp add sagbot --global --url https://mcp.sagbot.app/mcp
```

Then run `opencode mcp auth sagbot`: your browser opens SagBot, sign in and press Allow.

Check: `opencode mcp list` should show ✓ sagbot connected.

## Kiro

Add this to `~/.kiro/settings/mcp.json` (all projects, Kiro IDE and Kiro CLI; Command Palette → Kiro: Open user MCP config (JSON)). If the file already has mcpServers, add sagbot inside it:

```json
{
  "mcpServers": {
    "sagbot": {
      "url": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

Save the file: Kiro connects and opens SagBot in your browser. Sign in and press Allow.

Check: sagbot shows as connected in Kiro’s MCP Servers panel. In Kiro CLI, /mcp shows it.

## Amp

Add this to `~/.config/amp/settings.json` (all projects). If the file already has amp.mcpServers, add sagbot inside it:

```json
{
  "amp.mcpServers": {
    "sagbot": {
      "url": "https://mcp.sagbot.app/mcp"
    }
  }
}
```

Start Amp: it opens SagBot in your browser. Sign in and press Allow.

Check: `amp mcp doctor` shows sagbot.

## Grok Build

Run this in a terminal. It adds SagBot for all your projects, with no token:

```bash
grok mcp add --transport http sagbot https://mcp.sagbot.app/mcp
```

Then, in Grok Build, run `/mcps`, pick sagbot and press i: your browser opens SagBot, sign in and press Allow.

Check: `grok mcp doctor sagbot` should find no problems.

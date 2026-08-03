# Installing the Icemoon MCP server

This file is for an AI agent setting the server up on a user's machine. It is
short on purpose: there is nothing to build and nothing to compile.

## What you are installing

`icemoon-mcp` is a launcher, not the server. The MCP server itself ships inside
the Icemoon macOS app together with its own Python runtime. The launcher finds
that app and hands stdio over to it.

So the install is: **check the prerequisites, write one config block, restart the
client.** If you find yourself installing Python, cloning a repository, or
running a build step, stop — you are on the wrong path.

## Check the prerequisites first

Do these checks *before* writing any config. If one fails, tell the user what is
missing and stop; none of them are things you can fix by installing a package.

1. **macOS on Apple Silicon.** `uname -sm` must print `Darwin arm64`. The server
   drives iPhones through Apple's toolchain and does not run on Linux or
   Windows, or under an x86 emulation layer.

2. **The Icemoon app is installed.** Check `/Applications/AutomationStudio.app`
   and `~/Applications/AutomationStudio.app`. If it is somewhere else, note the
   path — it goes in `ICEMOON_APP` below. If it is nowhere, the user needs it
   from <https://icemoon.app> first; the MCP server does not exist without it.

3. **The app is running and licensed.** The server talks to the app's local
   dashboard. `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8088/`
   should answer `200`. If it does not, ask the user to launch Icemoon and
   activate their licence. The AI copilot is part of the Farm plan and higher —
   on a lower plan every tool call returns `upgrade_required`, which is a
   licensing answer, not a bug for you to debug.

4. **An iPhone is connected.** Stock iOS, over USB, set up per
   <https://icemoon.app/install>. Without a device the server starts fine but
   `list_devices` returns an empty list.

## Configure

Add this to the client's MCP server config:

```json
{
  "mcpServers": {
    "icemoon": {
      "command": "npx",
      "args": ["-y", "icemoon-mcp"]
    }
  }
}
```

That is the whole configuration. Two optional environment variables exist, and
you only need them if a check above turned something up:

| Variable | When to set it |
| --- | --- |
| `ICEMOON_APP` | The app bundle is not in `/Applications` or `~/Applications` — set the full path to `AutomationStudio.app`. |
| `ICEMOON_DASHBOARD_URL` | The user runs the dashboard on a non-default port. Defaults to `http://127.0.0.1:8088`. |

Do not invent other variables, and do not add API keys — the server has no
authentication and takes no credentials.

## Verify

Restart the MCP client, then call `list_devices`. A working install returns the
connected iPhones and their ports. If the list is empty but the call succeeded,
the server is installed correctly and no device is attached — say so rather than
reconfiguring anything.

From there, `connect_device(port)` selects a device and `identify_screen()` or
`open_app()` establishes where you are.

## If it fails

The launcher writes diagnostics to stderr and exits non-zero. Read the message
before changing anything — it names the cause:

- **"Icemoon MCP requires macOS"** — prerequisite 1 failed. Not fixable by
  configuration.
- **"Could not find the Icemoon app"** — prerequisite 2. The message lists the
  paths it searched. Either the app is not installed, or set `ICEMOON_APP`.
- **Tool calls return `upgrade_required`** — prerequisite 3. The install is
  fine; the user's plan does not include the AI copilot.
- **Tool calls return `license_unavailable`** — the app is not running. Ask the
  user to launch it.

## What this server does not need

No Python install, no `pip`, no Xcode, no jailbreak, no simulator, no build step,
no API keys, no cloud account. If a setup instruction you are considering
involves any of those, it is not part of installing Icemoon.

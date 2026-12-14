# Installing the Icemoon MCP server

Use this guide for the optional npm launcher on Apple silicon. For Claude Desktop, you can also [install the integration in Icemoon](https://icemoon.app/mcp#connect) and restart Claude Desktop. Choose one connection method to avoid duplicate entries.

## What you are installing

`icemoon-mcp` is a launcher, not the server. The MCP server itself ships inside
the Icemoon macOS app together with its own Python runtime. The launcher finds
that app and hands stdio over to it.

Once the app and iPhone are set up, check the prerequisites below, add the configuration and restart the client.

## Check the prerequisites first

Do these checks *before* writing any config. If one fails, tell the user what is
missing and stop; none of them are things you can fix by installing a package.

1. **Check the npm launcher requirements.** Version 1.0.1 declares macOS
   on Apple silicon (darwin/arm64). The app requires macOS 13.5 or later.
   An Intel compatibility test build of Icemoon is available separately.
   Do not assume the npm launcher works on Intel.

2. **The Icemoon app is installed.** Check `/Applications/AutomationStudio.app`
   and `~/Applications/AutomationStudio.app`. If it is somewhere else, note the
   path — it goes in `ICEMOON_APP` below. If it is nowhere, the user needs it
   from <https://icemoon.app> first; the MCP server does not exist without it.

3. **The app is running and licensed.** The server talks to the app's local
   dashboard. `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8088/`
   should answer `200`. If it does not, ask the user to launch Icemoon and
   activate their licence. Solo, Farm, Pro and Scale all include MCP.

4. **An iPhone is connected.** Use iOS 16 or later, USB and compatible Xcode per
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

Restart the MCP client and call `list_devices`. If the call succeeds but the list is empty, check whether the iPhone is unlocked, connected over USB and visible on the Icemoon dashboard. See [device setup](https://icemoon.app/install#step-6).

If several phones appear, ask which one to use. For a first check, follow the [Calculator example](https://icemoon.app/mcp#first-test) on one test phone.

## If it fails

The launcher writes diagnostics to stderr and exits non-zero. Read the message
before changing anything — it names the cause:

- **"Icemoon MCP requires macOS"** — prerequisite 1 failed. Not fixable by
  configuration.
- **"Could not find the Icemoon app"** — prerequisite 2. The message lists the
  paths it searched. Either the app is not installed, or set `ICEMOON_APP`.
- **Tool calls return `upgrade_required`** — check activation, app version and the
  specific tool's requirements. All four plans include MCP. Contact support
  if the message persists for an included feature.
- **Tool calls return `license_unavailable`** — the app is not running. Ask the
  user to launch it.

## What this server does not need

The launcher uses the server bundled with Icemoon. It does not need a
separate Python installation or a build step. The initial iPhone setup
requires a compatible Xcode installation and an Apple ID.

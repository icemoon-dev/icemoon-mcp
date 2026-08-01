#!/usr/bin/env node
/**
 * Launcher for the Icemoon MCP server.
 *
 * Icemoon drives physical iPhones from a Mac. The MCP server itself ships
 * inside the Icemoon desktop app (AutomationStudio.app) together with its own
 * Python runtime — this package only locates that app and hands stdio over to
 * it, so there is nothing to configure and no Python to install.
 *
 * Everything this process prints goes to stderr on purpose: stdout is the MCP
 * protocol channel and a single stray byte there corrupts the session.
 */
import { spawn } from "node:child_process";
import { accessSync, constants } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const SITE = "https://icemoon.app";

/** Candidate app bundles, most specific first. */
function candidates() {
  const fromEnv = process.env.ICEMOON_APP;
  return [
    ...(fromEnv ? [fromEnv] : []),
    "/Applications/AutomationStudio.app",
    join(homedir(), "Applications", "AutomationStudio.app"),
  ];
}

function isFile(p) {
  try {
    accessSync(p, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve the interpreter, server script and bundled dependency directory.
 * Mirrors the layout the app itself registers with Claude Desktop:
 *   Contents/Resources/mcp_python/bin/python3
 *   Contents/Resources/mcp_server.py
 *   Contents/Resources/mcp_libs
 */
function resolveServer() {
  for (const app of candidates()) {
    const res = join(app, "Contents", "Resources");
    const python = join(res, "mcp_python", "bin", "python3");
    const server = join(res, "mcp_server.py");
    if (isFile(python) && isFile(server)) {
      return { app, python, server, libs: join(res, "mcp_libs") };
    }
  }
  return null;
}

function fail(lines) {
  for (const line of lines) process.stderr.write(line + "\n");
  process.exit(1);
}

if (process.platform !== "darwin") {
  fail([
    "Icemoon MCP requires macOS.",
    "",
    "Icemoon drives physical iPhones through Apple's toolchain, which only",
    `runs on macOS (Apple Silicon). See ${SITE} for details.`,
  ]);
}

const found = resolveServer();
if (!found) {
  fail([
    "Could not find the Icemoon app (AutomationStudio.app).",
    "",
    "This package is only a launcher — the MCP server ships inside the app.",
    "",
    "  1. Install Icemoon:            " + SITE,
    "  2. Set up your Mac and iPhone: " + SITE + "/install",
    "  3. Launch the app once and activate your licence.",
    "",
    "Looked in:",
    ...candidates().map((p) => "  " + p),
    "",
    "If the app lives somewhere else, point ICEMOON_APP at the bundle:",
    "  ICEMOON_APP=/path/to/AutomationStudio.app npx -y @icemoon/mcp",
  ]);
}

// The server talks to the running app over its local dashboard HTTP port.
const dashboard =
  process.env.ICEMOON_DASHBOARD_URL || "http://127.0.0.1:8088";

const child = spawn(found.python, [found.server], {
  // stdin/stdout carry the MCP protocol untouched; stderr surfaces in the
  // host application's logs.
  stdio: "inherit",
  env: {
    ...process.env,
    DASHBOARD_URL: dashboard,
    PYTHONPATH: found.libs,
    PYTHONUNBUFFERED: "1",
  },
});

child.on("error", (err) => {
  fail([`Failed to start the Icemoon MCP server: ${err.message}`]);
});

// Pass signals through so the host can stop the server cleanly.
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => child.kill(sig));
}

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});

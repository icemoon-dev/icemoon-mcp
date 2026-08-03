# Tool reference

Every tool the Icemoon MCP server exposes, grouped the way the AI uses them. Coordinates are in points in the device's portrait coordinate space unless the tool name says `relative` (then 0.0–1.0 fractions of the screen). Almost every device tool accepts an optional `port` to target a specific iPhone from the pool for a single call; `port = 0` means the active device.

Results come back as JSON strings with an `ok`/`error` shape, so the AI always knows whether an action landed.

## Devices & session

| Tool | Signature | Description |
|---|---|---|
| `list_devices` | `()` | Discover running Icemoon devices and their ports. The usual first call of a session. |
| `connect_device` | `(port)` | Make a device the active one. Connections are pooled — switching is instant and doesn't drop other devices. |
| `disconnect_device` | `(port=0)` | Release a device from the pool. |
| `device_status` | `()` | Connection state of the active device. |
| `get_metrics` | `()` | Server-side counters: calls, errors, latencies — useful for debugging long sessions. |

## Screen understanding

| Tool | Signature | Description |
|---|---|---|
| `get_visible_elements` | `(max_depth=70, port=0)` | Structured dump of the current screen: buttons, labels, fields with identifiers, text, and frames. |
| `identify_screen` | `(app, port=0)` | Fingerprint the current screen against the app's navigation map — "you are on the profile page". |
| `get_screen_info` | `(port=0)` | Screen dimensions and orientation (needed to convert relative coordinates). |
| `get_screen_map` | `(app, screen)` | Known elements and gestures of a mapped screen, without touching the device. |
| `get_nav_map` | `(app)` | The whole navigation graph of a mapped app: screens, transitions, gestures. |
| `get_element_at_position` | `(x, y, port=0)` | What is under this point right now. |
| `find_by_id` | `(identifier, port=0)` | Locate an element by accessibility identifier or label. |
| `find_by_label` | `(text="", match="contains", type="", pick="last", port=0)` | Locate an element by visible label and/or type, picking one by position. For screens where the accessible name embeds dynamic text (a product title, a timestamp), match the short stable part and pick the 1st/3rd/last match top-to-bottom. `match` is `contains` \| `prefix` \| `exact` \| `regex`. |
| `screenshot_save` | `(port=0)` | Save a screenshot to disk and return its path. |

## Touch & input

All gestures are synthesized human-like: unique Bezier curves per swipe, natural timing jitter on taps, typing through the real iOS keyboard.

| Tool | Signature | Description |
|---|---|---|
| `tap` | `(x, y, wait_for="", port=0)` | Tap a point; optionally block until a given screen fingerprint appears (`wait_for`) instead of sleeping. |
| `tap_by_id` | `(identifier, wait_for="", port=0)` | Find an element by id/label and tap it — resilient to layout shifts. |
| `tap_by_label` | `(text="", match="contains", type="", pick="last", wait_for="", port=0)` | The label counterpart of `tap_by_id`: find by visible label and/or type, pick by position, tap in one call. Handy on web and dynamic screens — `tap_by_label("Save for later", match="prefix", type="Button", pick="last")` taps the bottom-most match. |
| `tap_relative` | `(rel_x, rel_y, wait_for="", port=0)` | Tap by screen fraction (0.0–1.0) — device-size independent. |
| `double_tap` | `(x, y, port=0)` | Double tap. |
| `touch_hold` | `(x, y, duration=1.0, port=0)` | Long press. |
| `swipe` | `(from_x, from_y, to_x, to_y, duration=0.5, port=0)` | Swipe between two points along a fresh Bezier curve. |
| `swipe_relative` | `(from_x, from_y, to_x, to_y, duration=0.5, wait_for="", port=0)` | Swipe by screen fractions — the workhorse for feeds, stories, carousels. |
| `scroll` | `(x, y, direction="down", port=0)` | Scroll at a point in a direction. |
| `pinch` | `(x, y, scale=0.5, velocity=-1.0, port=0)` | Pinch to zoom in/out. |
| `type_text` | `(text, submit=False, clear_before=False, port=0)` | Type through the real keyboard; optionally clear the field first and press return. |
| `smart_type` | `(text, submit=False, port=0)` | Typing with automatic keyboard-layout handling — switches languages/layouts as needed. |
| `keyboard_dismiss` | `(port=0)` | Hide the keyboard. |
| `press_button` | `(name="home", port=0)` | Hardware buttons: home, volume, etc. |

## Apps & navigation

| Tool | Signature | Description |
|---|---|---|
| `open_app` | `(name_or_bundle_id, wait_for="", port=0)` | Launch an app by name or bundle id, optionally waiting for a screen. |
| `kill_app` | `(name_or_bundle_id, port=0)` | Terminate an app. |
| `get_app_list` | `(query="", port=0)` | Installed apps, filterable. |
| `navigate_to` | `(app, target_screen, port=0)` | Go anywhere in one call: detects the current screen, computes a path through the app's navigation graph, executes it, and verifies arrival. Returns the target screen's elements and gestures. |
| `wait_for_screen` | `(fingerprint_id, timeout=5.0, poll_interval=0.3, port=0)` | Block until a screen appears — the right way to wait, instead of fixed sleeps. |

## Batching & plans

| Tool | Signature | Description |
|---|---|---|
| `run_batch` | `(actions, stop_on_error=True, port=0)` | Execute a sequence of actions in one round-trip: taps, swipes, typing, plus pseudo-actions `sleep {ms}` and `wait_for {identifier, timeout}`. The main speed tool. |
| `foreach_elements` | `(id_pattern, action="tap", start=0, count=0, max_iter=30, after_each="", regex=False, scroll_when_missing=True, settle_ms=700, port=0)` | Iterate over repeated elements (list rows, cards) applying an action, auto-scrolling to find more. |
| `sleep_delay` | `(ms)` | Explicit pause — prefer `wait_for_screen` when possible. |
| `plan_create` | `(goal, steps, device_udid="", task_id="")` | Publish a step plan for a multi-step task; it renders live on the Icemoon dashboard. |
| `plan_update_step` | `(step_index, status, note="", plan_id="")` | Mark steps running/done/failed as work progresses. |
| `plan_add_step` | `(text, plan_id="")` | Append a step to a running plan. |
| `plan_get` | `(plan_id="")` | Read back the current plan state. |

## Device state

| Tool | Signature | Description |
|---|---|---|
| `lock_device` | `(port=0)` | Lock the screen. |
| `unlock_device` | `(port=0)` | Wake and unlock. |
| `set_location` | `(latitude, longitude, port=0)` | Simulated GPS location (developer feature) — for testing location-dependent behavior. |
| `pasteboard_set` | `(content, port=0)` | Put text on the device clipboard. |
| `pasteboard_get` | `(port=0)` | Read the device clipboard. |
| `video_record` | `(action="start", port=0)` | Start/stop screen recording; returns the file when stopped. |
| `set_action_recording` | `(enabled, port=0)` | Mirror executed actions into the Action Container on the device page, so an AI session becomes a saved, replayable automation. |

## Scheduling & scripts

| Tool | Signature | Description |
|---|---|---|
| `list_saved_scripts` | `()` | Automations saved in the script library. |
| `schedule_task` | `(script_name, time_local, device_udid="", recurrence="once", weekdays=None, name="")` | Schedule a saved automation — once or recurring — on a device; it fires from the calendar even without the AI attached. |
| `list_scheduled_tasks` | `()` | Upcoming scheduled tasks. |
| `delete_scheduled_task` | `(task_id)` | Remove a scheduled task. |

## Utilities

| Tool | Signature | Description |
|---|---|---|
| `http_request` | `(url, method="GET", content_type="application/json", headers=None, body="", port=0)` | Fetch external data mid-task. URLs are validated and private-network targets are blocked (SSRF-safe). |
| `get_2fa_code` | `(account="default", secret="")` | Generate a TOTP code for a sign-in flow. Register an account once by passing its base32 `secret`; later calls need only `account`. The code can also be interpolated into `smart_type` text as `{{2fa:<account>}}`. Secrets stay in the running server and are masked in the audit log. |

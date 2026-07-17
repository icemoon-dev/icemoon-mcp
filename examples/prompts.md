# Example prompts

Things you can ask Claude once the Icemoon MCP server is connected. No syntax to learn — plain language; the AI picks the tools.

## Single device

- *Open Settings, turn on Do Not Disturb, then check it actually stuck.*
- *Go through the onboarding of the app I just installed and take a screenshot of every screen.*
- *Open the camera app, switch to video mode, and tell me what controls are on screen.*
- *Scroll through the feed for a minute and tell me the first three post authors you see.*
- *Type this message in the Notes app using the real keyboard: "draft for tomorrow".*

## Multi-step, with a live plan

- *In our app: log out, log back in as the test account, add two items to the cart, and stop at the payment screen. Show me a plan first.*
- *Navigate to the profile edit screen, change the display name, save, and verify the change from the main profile page.*

The AI publishes a step plan (`plan_create`) that renders live on the Icemoon dashboard, and marks steps done/failed as it goes.

## Fleet

- *List connected devices, then run the saved "morning report" automation on all of them and tell me if any device fails.*
- *On every connected iPhone: open our app, navigate to checkout, and record a short video of the flow.*
- *Compare the home screen of the app between device 8100 and 8101 — any layout differences?*

## Scheduling

- *Every day at 9:00, open the app, refresh the feed, and save a screenshot — schedule it.*
- *What's scheduled for tonight? Cancel the 22:00 task on the second device.*

## Turning AI sessions into automations

- *Before you start, enable action recording. Then do the task — I want to replay it later without you.*

With `set_action_recording(true)` every executed action lands in the Action Container on the device page, becoming a saved automation you can replay or schedule — no AI needed for subsequent runs.

# Hub as the installed app (2026-12-05)

The NoodleGames hub is the only thing players add to their home screen (user
call, see APP_FEEL.md). Goal: when opened from the home screen it should feel
like the app's home, not a marketing site.

## Findings

- Links to games are `target="_blank"`. On iOS 12.2+ a home-screen web app
  opens out-of-scope links (every game subdomain is out of scope; a manifest
  scope can't include subdomains) in an in-app browser sheet with a Done
  button that returns to the hub. `_blank` keeps the hub's state alive while
  the sheet is open, so links stay as they are. Community-documented
  behavior (firt.dev, WebKit bugs), not an Apple guarantee.
- The hub got none of today's app-feel work (press feedback, tap flash,
  safe areas, motion).
- When installed it still opens on the marketing hero and the "Why Noodle?"
  section.

## Changes

1. **Installed mode** (`display-mode: standalone` or iOS `navigator.standalone`):
   - Hide the hero and About sections; open straight on a compact "Today"
     header (date + progress) above the games grid.
   - No rubber-band (`overscroll-behavior: none`), only when installed, so the
     browser site keeps normal pull-to-refresh.
2. **Done today**: each game card shows a check when that game is finished
   today, and the Today header shows "3 of 10 done". Read from the shared
   `noodle-share-<id>` cookie (`{date, text}`) the games already write for
   Share All. Hub id `chain-link` maps to cookie id `chainlink`. Re-read on
   `visibilitychange` so it updates when you come back from a game.
   Caveat: iOS home-screen apps have their own storage, separate from Safari,
   so checks may not appear in installed mode on iPhone; they work in the
   browser. Verify on a device.
3. **App feel** on every page of the hub: no tap flash, press squish on
   buttons and cards, `viewport-fit=cover` + safe-area padding.
4. **Manifest**: description updated to the new copy.

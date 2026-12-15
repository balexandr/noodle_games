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
   Verified on a real iPhone (2026-12-07): checks show in the installed app
   after finishing a game in the in-app sheet.
3. **App feel** on every page of the hub: no tap flash, press squish on
   buttons and cards, `viewport-fit=cover` + safe-area padding.
4. **Manifest**: description updated to the new copy.

## Phase 2: Share all + daily streak (2026-12-07)

### Share all from the hub
- Button next to "N of 10 done today" (browser and installed), shown once at
  least one game is done.
- Text is identical to the games' own Share All (`shareAll.js`): header
  `Noodle Games: N/10 solved today 🍜`, then each game's share text in the
  games' roster order, from the shared `noodle-share-<id>` cookies.
- Native share sheet, else clipboard ("Copied"), same helper as the games.

### Cross-game daily streak
- A day counts once you finish **3 different games** (`STREAK_GOAL` in
  `src/utils/streak.js`), so a growing roster never means playing everything.
  Days before 2026-12-08 (`GOAL_FROM`) keep the old one-game rule, so the
  change broke no one's streak.
- Sources, merged by (date, game):
  - **Signed in:** `game_history` (date, game_id) rows (RLS: own rows only).
  - **Everyone:** a hub-local log (`noodle-days-games` in localStorage,
    `{ date: [gameIds] }`). Each visit records every game found in the shared
    cookies (today's, and yesterday's since they live 2 days), so opening the
    hub the next morning still counts. The old `noodle-days-played` date list
    is still read for days before 2026-12-08. Signed-out play only counts
    games the hub got to see.
- Alive if today or yesterday counts. Lines: "N-day streak" once today
  counts; "N-day streak, finish X more games today to keep it"; with no
  streak yet, "1 of 3 games toward a streak". Hidden with no streak and no
  games today.
- The installed iPhone app has its own storage, so its local log is separate
  from Safari's; signed-in players get the server count everywhere.
- Done today (2026-12-11): signed in, the checks and "N of 12 done" also
  include today's `game_history` rows, so deleting and re-adding the
  home-screen app (which wipes its cookies) doesn't reset them. Share All
  still needs the cookies, so it only lists games this app saw.

## Streak milestones (2026-12-14)

- At 7, 14, 30, 50, 100, 200 and 365 days of the cross-game streak, the hub
  shows a one-time celebration card with a Share button ("I hit a 30-day
  NoodleGames streak").
- Shown for the highest milestone reached within the last 2 days that hasn't
  been shown yet (`noodle-milestones-seen` in localStorage), so an existing
  long streak doesn't suddenly pop an old milestone.

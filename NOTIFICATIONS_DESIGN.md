# Daily reminders + home screen tip (design, 2026-12-14)

Two retention features for the hub. Nothing changes in any game's rules.

## 1. Home screen tip

Installed players come back more, and on iPhone only installed web apps can
get notifications (iOS 16.4+).

- Shown on the hub (browser, not installed) on phones only, from the
  **second distinct day** someone opens the hub. Days are tracked locally
  (`noodle-hub-days`, last 10 dates).
- iPhone/iPad (any browser): text steps, "Tap Share, then Add to Home
  Screen", with the share glyph drawn inline.
- Android: only when the browser fires `beforeinstallprompt`; shows an
  "Install" button that opens the native prompt.
- Desktop: never.
- "Not now" hides it for 14 days (`noodle-install-tip-dismissed` = date).
- Sits right under the hero, above Today's pick.

## 2. Daily reminder (web push)

### Player side (hub)

- Shown where push works: the installed iPhone app, and Android/desktop
  browsers that have `PushManager`. Hidden in an iPhone Safari tab (no push
  there; the tip above covers it).
- Off by default. "Remind me daily" asks for permission (from the tap, as iOS
  requires), subscribes, and saves the subscription. A time picker offers
  8 AM, 12 PM or 7 PM in the device's own time zone.
- On: "Daily reminder at 8 AM", with Change and Turn off. Blocked: a short
  note that notifications are off in Settings.
- Whenever the hub opens (and when the done count changes) it reports
  `played_day` (today in New York time if at least one game is done) and the
  current streak for this subscription, so the reminder can skip days you've
  already played and mention your streak.
- `public/sw.js`: a minimal service worker with only `push` and
  `notificationclick` handlers. **No fetch handler and no caching**, so it can
  never serve a stale site.

### Sending

- GitHub Actions cron in this repo, hourly at :07
  (`.github/workflows/reminders.yml`), runs `scripts/send-reminders.mjs`
  with `web-push`.
- It asks Supabase for due subscriptions with `push_due(secret)`, sends,
  then reports with `push_mark(secret, sent, gone)`. Gone means the push
  service answered 404/410 (uninstalled or permission revoked); those rows
  are deleted.
- Due means: the local hour is within 3 hours after the chosen hour (cron
  can run late), nothing was sent yet for that local day, and the player
  hasn't played that day.
- Message: title "NoodleGames". Body "Keep your N-day streak going. Today's
  puzzles are ready." when the stored streak is alive (played yesterday),
  else "Today's puzzles are ready. 12 quick games, a few minutes each." Tap
  opens the hub.
- VAPID subject is `https://noodlegames.co` (no email goes to push services).

### Secrets (GitHub repo secrets, never in code)

`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_CRON_SECRET`,
`SUPABASE_URL`, `SUPABASE_ANON_KEY`. The public VAPID key is also in the hub
code (it's public by design).

The cron secret is stored in the database (`push_config`) by the setup SQL,
which is run by hand and not committed with the real value.

### Data

`push_subscriptions`: endpoint (pk), p256dh, auth, hour, tz, user_id (if
signed in), played_day, streak, last_sent_day, created_at. RLS on, no
grants; all access through the functions below.

| Function | Who | Does |
| --- | --- | --- |
| `push_subscribe(endpoint, p256dh, auth, hour, tz)` | anon, authenticated | upsert |
| `push_unsubscribe(endpoint)` | anon, authenticated | delete |
| `push_touch(endpoint, played_day, streak)` | anon, authenticated | update state |
| `push_due(secret)` | anon (secret checked) | list due rows |
| `push_mark(secret, sent[], gone[])` | anon (secret checked) | record sends, delete gone |

Privacy page: new "Daily reminder" bullet.

### Limits

- GitHub may delay scheduled runs and pauses schedules after 60 days with no
  repo activity.
- Reminders only know about plays the hub saw (opening the hub after
  playing), or the signed-in account's history via the streak.

## 3. Streak warning (2026-12-14)

- Same subscribers as the daily reminder; no separate opt-in. The reminder
  card says "Plus a heads-up at 9 PM if your streak is about to end."
- The hub also reports `safe_day` (today, once today's games count toward
  the streak: `STREAK_GOAL` different games) and `left` (games still needed
  today).
- `push_warn_due(secret)`: local hour 21 to 23, streak > 0, `safe_day` is
  yesterday (alive, not yet secured today), no warning sent today.
- Text: "Your 12-day streak ends tonight. Finish 2 more games to keep it."
  Separate notification tag so it doesn't replace the morning one.
- Recorded with `push_mark_warn(secret, sent, gone)`.
- Grace days aren't considered (a warning may go out on a day the grace day
  would have saved the streak); it still nudges toward playing.

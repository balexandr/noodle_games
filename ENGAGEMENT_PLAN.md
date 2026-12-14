# Engagement plan (council review, 2026-12-10)

Three reviewers (retention designer, social strategist, skeptical player)
read the code independently. Audience is mostly the owner's friends, so
every pick favors friend competition and protecting streaks over
growth-at-scale tactics.

Status (2026-12-14): #1 built (hub weekly grace day), #5 and #6 built
(STATS_SYNC_DESIGN.md). Also built: daily reminders and the home screen tip
(NOTIFICATIONS_DESIGN.md).

## Ranked

1. **Streak protection (S, hub first).** One missed day no longer zeroes
   the streak: either 1 free grace day per week, or a "freeze" earned by
   finishing all 12 games (hold max 2). Today `src/utils/streak.js` and
   every game's streak reset after a single miss. Only streak counting
   changes, never puzzle rules. Two of three reviewers raised it.
2. **"Beat me" challenge links (M, all 12 repos, no schema).** Share link
   carries the sender's result (`?vs=BRY&s=83`); the friend plays, then
   sees "You beat BRY by 12s" with a one-tap reply. No sign-in needed and
   it recruits friends-of-friends. URL scores are for banter only, never
   written to the leaderboard. Pilot in one game first.
3. **Crews: private friend boards (M, hub + Supabase).** Invite link,
   crew board across all 12 games, "who hasn't played yet". Two of three
   reviewers picked it. Catch: needs sign-in, so friends without accounts
   are invisible.
4. **Weekly crew recap (S after Crews).** Sunday shareable card: crowns
   won, "most improved", fun awards. Score by placement among friends, not
   raw scores, since games score differently.
5. **Streak sync across devices (M, all 12 repos).** Per-game stats live in
   one browser per subdomain (`src/hooks/useStats.js`). For signed-in
   players, rebuild played/streak/best from `game_history` and keep the
   higher numbers.
6. **Consistent stats tiles (S, all 12 repos).** Same Played / Streak /
   Best streak tiles everywhere plus one game-specific number. Hunch's
   result screen shows no streak at all.

## Notes

- A reviewer flagged that cancelling the iOS share sheet still copies to
  the clipboard. That is the suite-wide `shareOrCopy` behavior by design
  (Tandem's tests assert it), not a Hunch-only bug. Low priority.

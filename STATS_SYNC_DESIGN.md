# Consistent stats tiles + streak sync (design, 2026-12-14)

Engagement plan items #5 and #6. No game rule changes.

## 1. Same four tiles everywhere

Every game's Stats screen and end-of-game screen shows the same row:

| Played | (one game-specific number) | Streak | Best streak |

The second tile stays per game: Win % (Sequence, Hunch, Knot), Best time
(Chain Link, Quill, Sway, Pathways, Realm), At par (Tumble), Clean (Taper,
Splice), Best score (Tandem).

Fixes:
- Last tile is always "Best streak" (today: "Best", "Max", "Max streak").
- The game-specific tile says what it is ("Best time" or "Best score", never
  a bare "Best").
- Hunch's Stats labels use the same casing as everyone else.
- Tandem's Stats screen moves Best score to the second tile.
- Hunch's end-of-game screen gains the tile row (it shows no stats today).

Labels only; colors and sizes stay each game's own.

## 2. Streak sync across devices (signed-in players)

Today each game's stats live in one browser (`<game>-stats` in
localStorage). A player who switches phones, or reinstalls the home-screen
app, starts at zero.

`game_history` already has one row per (player, game, day) with outcome
won/lost, written by every game when signed in. That's enough to rebuild
the streak numbers; times, scores and distributions can't be rebuilt and
stay local.

### Shared module `src/lib/statsSync.js` (identical in all 12 games)

- `historyStats(rows, todayKey)`: from `{date, outcome}` rows, the same rules
  the games use: a win the day after a win extends the streak, a loss sets
  it to 0, and a streak whose last day is before yesterday is 0. Returns
  `{ gamesPlayed, gamesWon, currentStreak, maxStreak, lastCompletedDate }`.
- `mergeStats(local, server, todayKey)`: never lowers anything.
  - `gamesPlayed`, `gamesWon` (only where the game tracks it), `maxStreak`:
    the higher number.
  - Current streak: the two win runs (local ending at its last day, server
    ending at its last day) are joined when they overlap or touch, so playing
    yesterday on the laptop and today on the phone counts as 2. If the most
    recent day on either side was a loss, the streak is 0.
  - `lastCompletedDate`: the later one, so the game can't count the same day
    twice (if today's puzzle was already played on another device, playing it
    again here doesn't add to stats).
  - Returns the same object when nothing changes, so nothing re-renders or
    re-saves.
- `syncStats(gameId)`: signed in only. Reads this game's `game_history`
  rows (RLS returns only your own), returns `historyStats` or null.

### Hook change

Each game's `useStats` runs `syncStats` once on load and merges the result
into state and localStorage. Signed-out players: nothing changes.

### Limits

- Only days played while signed in are in `game_history`.
- Best time, score, stars and distributions stay per device.

# Visual pass (2026-12-05)

Step 3 of the app-feel plan (MOTION_DESIGN.md, TUTORIAL_DESIGN.md). Goal: clean,
calm, native-app look. Each game keeps its own accent color and logo; what goes
is the decoration layered on top. Per-game home screen install is out of scope
(user: only the NoodleGames hub should be installable, and it already is).

## Audit (what read as AI-made)

- Busy animated page backgrounds: Knot rope lattice + breathing glow, Realm
  drifting gems + sweeping glow, Pathways/Chain Link dot grids + vignettes,
  Sequence/Tumble radial glows.
- Over-built board frames: brass tacks, corner ornaments (◈), bevels, gloss
  sheen on every cell, colored outer glows.
- Frosted-glass `backdrop-filter` on every overlay.
- Inter everywhere (the default AI web font).
- Tiny uppercase letter-spaced micro labels (TIME, CROWNS, LEVEL BARS).
- UX bug: the leaderboard and stats header icons are both bar charts.

## Rules

1. **Font**: body text uses the system UI stack (SF Pro on iPhone, Roboto on
   Android), the same font native apps use. No download. Fredoka stays for
   logos and big titles (shared-style rule).
   `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, system-ui, sans-serif`
2. **Backgrounds**: flat `--bg`. No patterns, glows, vignettes, or ambient
   animation. Delete the decoration rules, don't override them.
3. **Overlays**: solid dim, no blur.
4. **Boards**: simple rounded container, no ornaments. Cells are flat fills
   with a thin border; no gloss gradients, no outer glows. Physical pieces that
   are meant to look like tiles (Tumble, Sway letter tiles) keep their depth.
5. **Labels**: sentence case, normal tracking ("Time", not "TIME").
6. **Header**: leaderboard icon becomes a trophy so it's distinct from stats.
7. Accent colors unchanged. No purple, no em dashes.

## Hub

- Remove the floating decorative shapes and the gradient "today" card (solid).
- Copy: drop "No downloads, no accounts" (there is a Sign in button, and the
  line had a dash).
- Same font rule as the games.

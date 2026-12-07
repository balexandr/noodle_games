# Accessibility pass (2026-12-07)

Scope: all 9 games and the hub. Target: WCAG 2.2 AA where it's practical for
puzzle games.

## Method

1. Automated: axe-core on each game's main screen, its How to Play, its Stats
   modal, and the hub (browser and installed modes), at phone size.
2. Manual checks axe can't do:
   - Pinch zoom allowed (no `user-scalable=no` / `maximum-scale`).
   - Visible keyboard focus (no global `outline: none` without a replacement).
   - Modals: dialog role and label, Escape closes, focus moves into the modal
     and returns to the button that opened it.
   - Icon-only buttons have accessible names.
   - Reduced motion respected (already covered by the motion pass).

## Findings and fixes

axe-core before: 7 rule types failing on every game and the hub. After: only
logotype contrast (game titles, NoodleGames wordmark), which WCAG 1.4.3 exempts.

| Issue | Fix |
|---|---|
| Pinch zoom blocked (`user-scalable=no`) in 7 games | Removed. `touch-action: manipulation` already stops double-tap zoom on boards. Knot's guess input raised to 16px so iOS doesn't zoom on focus. |
| No visible keyboard focus (global `outline: none`) | Shared `:focus-visible` ring in each game's accent (and the hub). |
| Dim text below 4.5:1 | Each game's `--text-dim` lightened just enough (computed per game against every background it sits on); Hunch `--text-muted` darkened. |
| White text on accent buttons (1.5 to 3.8:1) | Dark ink via `--on-accent` everywhere, like Quill/Knot/Chain Link already did. Hub: ink on orange fills, `--color-primary-text` (#c2410c) for small orange text, `--color-primary-large` for the hero. Logos keep the brand orange. |
| Modals: no dialog role/name, no focus handling | Shared `Presence.jsx`: dialog role + label from the heading, focus moves in and is trapped, Escape closes the topmost, focus returns to the opener. Hunch modal titles became real headings. |
| Tutorial carousel not keyboard reachable | Focusable, labeled ("card 2 of 3"), arrow keys. |
| Small tap targets | Footer links and Quill clue rows at least 24px; hub rating stars 28px. |
| Misc | Tumble star rows get `role="img"`; Knot's locked card and tutorial demo colors; hub footer copyright; installed hub keeps the "All Games" heading for screen readers. |

## Known gap, kept on purpose

WCAG 2.2 AA 2.5.7 (dragging needs a single-pointer alternative) and 2.1.1
(keyboard, Level A):
- **Sequence**: drag to reorder; keyboard works (dnd-kit), no tap alternative.
- **Pathways, Chain Link**: drag only; no tap or keyboard play.
- Sway and Tumble already offer tap-to-pick, tap-to-place.

User decision (2026-12-07): no accessibility change may alter game mechanics.
Pathways already uses a tap on a dot to restart that path, and Chain Link's
"lift your finger and the path resets" rule is deliberate, so tap modes stay
out. Revisit only with the user.

# App-feel base kit (2026-12-05)

Step 1 of the app-feel plan (with MOTION_DESIGN.md, TUTORIAL_DESIGN.md,
VISUAL_DESIGN.md), minus per-game home screen install: the user only wants the
NoodleGames hub installable, and it already has a manifest.

## What it does (all 9 games)

- **No rubber-band / pull-to-refresh**: `overscroll-behavior: none` on html and
  body.
- **Notch and home bar**: `viewport-fit=cover` in the viewport meta, plus
  `env(safe-area-inset-*)` padding on `#root`.
- **Steady height**: `100vh` becomes `100dvh` (Knot, Hunch) so the layout
  doesn't jump when Safari's bar hides. `100vh` stays as a fallback line.
- **No web tells**: no grey tap flash (`-webkit-tap-highlight-color`), no
  long-press text selection or callout on game UI (inputs stay selectable),
  `touch-action: manipulation` to kill double-tap zoom delay.
- **Haptics**: `src/utils/haptics.js`, `haptic('light' | 'success' | 'error')`.
  - Fired on: solve (success), loss (error), wrong guess in Knot and Hunch
    (error).
  - Android: Vibration API.
  - iOS 18+: Safari has no Vibration API; clicking a hidden
    `<input type="checkbox" switch>` plays the system haptic. Best effort: it
    only fires inside a user gesture, and it's skipped while a text input has
    focus so it can't close the keyboard.

## Code

CSS lives in a marked block at the end of each game's `src/index.css`.
`haptics.js` is the same file in every repo.

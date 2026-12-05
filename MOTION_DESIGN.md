# Motion pass (2026-12-05)

Goal: make all NoodleGames feel like native apps, not web pages. This is step 2
of the app-feel plan (1 = PWA/haptics base kit, 3 = visual pass, 4 = tutorial
rewrite). Applies to all 9 hub games: sequence, chain_link, knot, hunch,
pathways, quill, realm, sway, tumble.

## Audit (what made motion feel cheap)

- Every modal (HowToPlay, Stats, Leaderboard, Win/Result) unmounts instantly on
  close. No exit animation anywhere. Biggest "web page" tell.
- Enter animations mostly use flat `ease` (51 uses vs 23 spring-ish curves).
- Win sheet appears 120ms after the solve, covering the board before it can
  celebrate. Realm, Pathways, Chain Link boards have no win animation at all.
- Realm crowns appear with no feedback. Chain Link / Pathways cell pop is 160ms
  `ease`, too short and flat to read.
- Press feedback is inconsistent: `scale(.98)` (invisible) on some buttons,
  none on header icon buttons.

## Shared pieces (copied into every repo, repos stay standalone)

### Motion tokens (`src/index.css` `:root`)

```
--ease-out:    cubic-bezier(0.22, 1, 0.36, 1)    /* enters, settles */
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1) /* overshoot pops */
--ease-in:     cubic-bezier(0.55, 0, 1, 0.45)    /* exits */
```

### `Presence` component (`src/components/Presence.jsx`)

Wraps each modal in App.jsx. Keeps children mounted for the exit animation
after `show` goes false, and can delay entry (`delay` ms).

```jsx
<Presence show={showStats}><StatsScreen ... /></Presence>
<Presence show={won && !winDismissed} delay={WIN_SHEET_DELAY}>...</Presence>
```

Renders `<div class="presence" data-state="open|closing">` with
`display: contents`, so layout is untouched. Every modal is
`overlay > modal`, so global CSS targets `.presence > *` (overlay) and
`.presence > * > *` (sheet). Specificity (0,2,0)+ beats module classes, so it
replaces each modal's own enter animation with one consistent one:

- Open: overlay fades 200ms; sheet rises 24px + scales .94 -> 1, 460ms spring.
- Closing: overlay fades 200ms ease-in; sheet drops 16px + scales .96, 180ms.
- Children are kept with their last props while closing (no blank flash).

### Win sheet delay

The win/result sheet waits ~900ms after the solve so the board's celebration
plays first. Same delay on reload of a solved board (harmless, reads as a beat).

### Press feedback (global)

`:where(button:not(:disabled)):active { scale: 0.95 }` uses the independent
`scale` property, so it stacks with existing `transform` rules (Realm reset
rotate etc.) instead of replacing them. Board containers carry `data-board` and
opt out (`[data-board] button:active { scale: none }`) so drag/tap cells keep
their own game-specific feedback.

### Reduced motion

`prefers-reduced-motion: reduce` drops the Presence animations to plain fades
and disables the press scale.

## Per-game board work

| Game | Place feedback | Win celebration |
|------|----------------|-----------------|
| realm | crown pops in with spring (new) | diagonal cascade bounce across cells (new) |
| pathways | cellPop -> 240ms spring | diagonal cascade bounce (new) |
| chain_link | cellPop -> 240ms spring | path cells cascade bounce in path order (new) |
| quill | letter pops on entry (new) | existing gild, keep |
| sequence | existing reveal, spring curve | existing |
| knot, hunch, sway, tumble | existing (already have cinch/flip/drop/settle) | existing |

## Out of scope here

Haptics and sound (step 1 kit), fonts and glass removal (step 3).

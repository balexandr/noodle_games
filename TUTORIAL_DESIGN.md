# Tutorial rewrite (2026-12-05)

Step 4 of the app-feel plan (see MOTION_DESIGN.md). Old How to Play modals were
walls of text: icon + bold title + long sentence rows, plus a static example.
That reads AI-written. Pathways' "Start playing" button was also cut off on a
390x844 phone.

## Pattern

Swipeable cards, like an app onboarding:

- 3 cards per game (Knot: 2 on old non-Knot days). Each card is an animated
  demo + a 2-4 word title + one short line (aim 12 words or fewer).
- Swipe (native CSS scroll-snap, real momentum) or tap Next. Last card's button
  is "Let's play". Dots show position and are tappable. X closes any time.
- A card's demo restarts from the top every time you land on it, then loops.
- Arrow keys move between cards on desktop.
- No backdrop blur (step 3 drops the frosted glass look anyway).

## Shared pieces (copied into every repo)

- `src/components/Tutorial.jsx` + `Tutorial.module.css`: the shell. Takes
  `cards: [{ demo, title, text }]`, `onClose`. Keeps `overlay > modal` so
  `<Presence>` animates it.
- Themes itself from each game's CSS variables, with fallbacks for Hunch's
  different names (`--surface2`, `--text-muted`). Button text uses
  `--on-accent` (default white; Knot sets dark brown, Chain Link and Quill
  already set theirs).
- Each game's `HowToPlay.jsx` keeps its export name and props, and just builds
  its cards + demos. Demo CSS lives in that game's `HowToPlay.module.css`.

## Copy

| Game | Card 1 | Card 2 | Card 3 |
|------|--------|--------|--------|
| Sequence | **Drag into order.** Put all 6 in order for today's prompt. | **Submit to check.** Green is in the right spot. Red isn't. | **Three tries.** Fix the red ones. Fewer tries, better score. |
| Chain Link | **START to END.** Drag a path from green START to red END. | **Every step is a word.** FIRE + PLACE = FIREPLACE. Every link must work. | **No diagonals.** Up, down, left, right. Lift your finger and it resets. |
| Knot | **One word fits all three.** Find the word that follows every clue. | **Tie the Knot.** Your 3 answers become the Knot's clues. | **Three guesses each.** Tie the Knot to win. All 4 makes the leaderboard. |
| Knot (old days) | same | (none) | **Three guesses each.** Solve all 3 to win. |
| Hunch | **One hidden answer.** An animal, a food, a place, a thing, a name. | **Clues get easier.** A wrong guess or a skip flips the next card. | **Trust your hunch.** Fewer clues used, higher score. 5 guesses. |
| Pathways | **Connect the pairs.** Drag each dot to its match. | **Fill every cell.** Connected isn't enough. Cover the whole board. | **No crossings.** Draw over a line to reroute it. Solves itself. |
| Quill | **Tap and type.** The clue for your word lights up. | **Tap again to turn.** Switch between Across and Down. | **★ is the theme.** Starred answers share today's theme. Clock stops when it's right. |
| Realm | **One crown each.** One per row, column, and color. | **No touching.** Not even at the corners. | **Tap to mark.** Once for ✕, twice for a crown. Solves itself. |
| Sway | **Letters have weight.** A is 1, B is 2, up to Z at 26. | **Balance every bar.** Weight × distance must match on both sides. | **It spells a word.** Use every letter. Only one way balances. |
| Tumble | **Spell it in a row.** Slide letters along rows or columns. Left to right wins. | **Blocks stop you.** Letters can't pass blocks or each other. | **Beat par.** Par is the fewest moves. Hints cost one move. |

## Demos (one per card, CSS keyframe loops, game colors)

- Sequence: a bar lifts and drops into its slot / bars reveal green, green,
  red / emoji-grid rows appear, last all green.
- Chain Link: 3x3 word grid, path lights FIRE > PLACE > MAT / two tiles join,
  compound word appears / 4 arrows glow, a diagonal is crossed out.
- Knot: TOOTH HAIR PAINT, then BRUSH pops in / SNOW FIRE BASE pull into BALL /
  guess slots: miss, miss, hit.
- Hunch: "?" card with the category cycling / index cards flip one by one /
  result squares: wrong, then right.
- Pathways: blue then orange path draw on a 3x3 / two empty cells pulse, then
  orange reroutes through them / orange cuts through blue, blue gets cut.
- Quill: CAT types into a highlighted row / highlight turns from row to column
  / starred clue gilds, timer stops.
- Realm: crowns pop in row by row on a 4x4 / two diagonal crowns flash red /
  one cell cycles empty, ✕, crown.
- Sway: tiles A 1, M 13, Z 26 drop in / bar tips then levels and glows / hook
  tiles fill in to spell a word.
- Tumble: the old SUN slide demo / a letter slides and bumps a block / move
  counter ticks up to par.

## Also in this pass

Hunch now auto-opens the tutorial on first visit like every other game
(`hunch-how-to-play-seen`).

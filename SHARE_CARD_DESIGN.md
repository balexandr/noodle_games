# Share All as a picture (design, 2026-12-15)

Hub "Share all" sends one image instead of a wall of text, **only on a full
12 of 12 day** (2026-12-15, owner is polling friends before widening it).
Any other day shares text exactly as before.

- 1080x1350 PNG drawn on a canvas (`src/utils/shareCard.js`), light theme
  always: logo, date, "N of 12 solved", 12 tiles in the same roster order as
  the text share, "Play at noodlegames.co" and the hub streak.
- Each tile: the game's hub icon, name, a check when played, and up to two
  short lines from that game's own share text (`summarizeShare`: drops
  "Game #N", emoji square grids and link lines). Unplayed games are greyed
  out with "Not played yet".
- Icons are plain SVG strings generated from `GameIcons.jsx` /
  `NoodleLogo.jsx` by `node scripts/build-share-icons.mjs` into
  `src/utils/shareCardIcons.js`. Re-run it after changing an icon.
- The image is drawn ahead of time whenever the finished games or streak
  change, because iOS only opens the share sheet straight from a tap.
- Shared with `navigator.share({ files, text })`; the text is just the
  header line plus the link. Where files can't be shared (most desktops),
  the button falls back to the existing text share. An "as text" link under
  the button keeps the old text share available.
- The drawing code is lazy-loaded (about 3 KB gzipped).

## In the games (2026-12-15)

Each game's "Share all completed" button tries the picture first
(`src/utils/useShareAllCard.js`, same file in every game, plus copies of
`shareCard.js` and `shareCardIcons.js`; `shareAllTiles` in `shareAll.js`).
If the device can't share files it falls back to the existing text share.
The games don't know the hub streak, so their picture has no streak line,
and there's no "as text" link in the game footers.

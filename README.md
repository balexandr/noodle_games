# NoodleGames

**[noodlegames.co](https://noodlegames.co)**

The hub for NoodleGames: quick daily puzzle games you play in the browser. This repo is the landing page only. Each game lives in its own repo and runs on its own subdomain; the hub links to them, shows ratings and today's leaderboard leader, and hosts the shared sign-in flow.

## Games

| Game | Description |
|------|-------------|
| Sequence | Arrange six items in the correct order based on a daily prompt. Three attempts to get it right. |
| Chain Link | Draw a path through a 4x4 word grid where every step forms a compound word. One chain per day. |
| Hunch | Five clues, one hidden answer. The earlier you guess right, the higher your score. |
| Knot | Find the word that follows three clues to form a compound word. New puzzle daily. |
| Pathways | Connect matching colored pairs with a single line and fill every cell. New grid daily. |
| Quill | A daily mini crossword where a few starred answers share the day's theme. 5x5 weekdays, 6x6 Saturdays. |
| Realm | Place one crown in every row, column, and colored region. No two may touch. |
| Tandem | Click two words that pair up, in order, before the clock runs out. One attempt daily. |
| Tumble | Drag letters around blocks and each other to line up the daily word in a single row. |
| Sway | Hang letter weights on a mobile until every bar balances; the hooks spell the hidden word. |

`src/data/games.js` is the source of truth for the cards, the "Newest" sort, and the JSON-LD structured data.

## Features

- **Ratings**: 1 to 5 stars per game, one rating per device (random device id in localStorage), no account needed. "Newest / Top Rated" re-sorts the grid. See `RATINGS_DESIGN.md`.
- **Today's leader**: each card shows the day's #1 score from the shared daily leaderboard. See `LEADERBOARD_DESIGN.md`.
- **Accounts (optional)**: `/login`, `/auth/callback`, `/logout`, and `/profile` run the only OAuth flow for every game. The session is stored in a `.noodlegames.co` cookie so all subdomains can read it. See `LEADERBOARD_DESIGN.md` and `PROFILE_DESIGN.md`.
- **Privacy page**: prerendered to static HTML at build time so `/privacy` returns a real 200.

## Setup

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Without the Supabase env vars the site still runs; ratings, leaders, and sign-in are just disabled.

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Vite dev server |
| `npm test` | Vitest suite (jsdom, Supabase mocked, no network) |
| `npm run build` | Build to `dist/`, prerender `/privacy`, copy `index.html` to `404.html` for SPA routing |
| `npm run preview` | Serve the built `dist/` |
| `npm run deploy` | Build and push `dist/` to the `gh-pages` branch (GitHub Pages, custom domain via `public/CNAME`) |

## Adding a game

1. Add an entry to `src/data/games.js` (`id`, `launched` as the puzzle #1 date, `title`, `description`, `status: 'active'`, `tags`, `url`).
2. Add a unique icon component to `src/components/GameIcons.jsx` and register it in `GAME_ICONS` under the same `id`.
3. Add the game's sitemap to `public/sitemap-index.xml`. The Privacy page picks up the subdomain from `games.js` automatically; bump its "Last updated" date.
4. Add the id to the expected list in `src/test/games.test.js`, then run `npm test`.

## Project structure

```
src/
  components/   Header, Footer, Layout, GameCard, RatingStars, icons, Avatar
  pages/        Home, Privacy, Login, AuthCallback, Logout, Profile
  hooks/        useGameRatings, useLeaderboardLeaders, useAuthUser
  lib/          supabase.js (clients, session cookie, device id), auth.js (shared auth constants)
  utils/        sortGames.js, leaderboardLeaders.js
  data/         games.js
  test/         Vitest specs and setup
scripts/        prerender-privacy.mjs (runs after vite build)
public/         static assets, CNAME, sitemaps, manifest
```

## Tech

React 18, Vite 4, React Router 6, Supabase JS, Vitest. Deployed with gh-pages to GitHub Pages.

## License

MIT

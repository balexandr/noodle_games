# Daily answer pages (design, 2026-12-09)

Status: **parked (2026-12-10).** Audience is mostly friends, so there is no
search demand for the game names yet, and several names (Knot, Sway, Quill,
Realm, Splice) are common words that are hard to rank for. Revisit when
Google Search Console shows impressions for game-name searches.

## Goal

Rank for "<game> answer today" style searches, the biggest organic traffic
source for daily puzzle sites, and give friends a page to settle arguments.

## What gets built

- `noodlegames.co/answers/` : index of the last 30 days, newest first, plus
  links to each month.
- `noodlegames.co/answers/YYYY-MM-DD/` : one page per **past** day.
  - H1: "NoodleGames answers for Tuesday, December 8, 2026"
  - One H2 section per game ("Knot answer, December 8"), the answer text,
    and a "Play today's Knot" link.
  - Prev / next day links, link to the hub.
  - Pathways, Realm, Tandem: no text answer, so a one-line "play it" link.
- Real static HTML (prerendered), not the SPA, so crawlers get full text and
  GitHub Pages returns 200 (same approach as `/privacy`, see
  `scripts/prerender-privacy.mjs`).
- Every page added to `sitemap.xml`; unique `<title>`, meta description,
  canonical URL, and `Article` JSON-LD.
- Hub "Yesterday's answers" panel gets a "See all answers" link to the page.

## Rules

- **Never publish today's or future answers.** Only dates before "today" in
  America/New_York at build time.
- Data comes from each game's live `answers.json` (already shipped), fetched
  at build time. A game that fails to fetch is left off that build instead of
  failing the build.
- Keep it in the hub's look (light/dark, shared footer).

## The catch: pages need a daily rebuild

The site is static, so yesterday's page only exists once the hub rebuilds.
Plan: a GitHub Actions workflow in `noodle_games` on a cron just after
midnight ET (05:10 UTC covers both EST and EDT) that builds and publishes
to gh-pages. Needs repo secrets `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` (the hub build reads them). Manual `npm run deploy`
keeps working.

## Open questions

- Backfill: all past days since each game launched (~200+ pages), or start
  from launch of this feature? Recommendation: backfill, more pages to index.
- Answer pages on the hub domain only (recommended, keeps search authority in
  one place), not on each game subdomain.

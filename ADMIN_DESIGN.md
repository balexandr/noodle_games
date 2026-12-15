# Admin panel (design, 2026-12-11)

Owner-only page at `noodlegames.co/admin` to see who signed up and how many
distinct visitors (IP addresses) the sites get.

## Rules

- The owner's email is **never in the repo**. Access is decided in the
  database: `admin_emails` holds allowed emails, `is_admin()` checks the
  signed-in user's email against it. The table has RLS on, no policies, no
  grants, so the browser can't read it.
- Everything the page shows comes from one `security definer` RPC,
  `admin_overview()`, which raises `not allowed` for anyone else. Non-admins
  and signed-out visitors see a plain "Not found" page.
- `/admin` is not linked anywhere public. The Profile page shows an "Admin"
  link only when `is_admin()` returns true. The page sets `noindex`.

## Visit log

- Every site (hub + 12 games) calls `log_visit(p_site)` once per day per
  browser (localStorage key `noodle-visit` = today's date in America/New_York),
  only on `*.noodlegames.co` (never from localhost).
- The function reads the client IP from the PostgREST request headers
  (`cf-connecting-ip`, else `x-real-ip`, else the first `x-forwarded-for`
  entry), plus `cf-ipcountry` and `user-agent`. The browser never sends its
  own IP, so it can't be spoofed through the API body.
- One row per (ip, day, site). Repeat calls are no-ops. `p_site` must be in an
  allow-list, so the table can't be stuffed with junk site names.
- Signed-in visitors also get `user_id` stored, so an IP can show "signed in as".
- Rows older than 90 days are deleted inside `log_visit` (no cron needed).
- The privacy policy states this.

## What the page shows

- Tiles: total accounts, new accounts (7 days), visitors today (unique IPs),
  new visitors (7 days, IPs never seen before).
- Last 30 days: per day unique IPs, new IPs, signups (simple bars).
- Accounts table: display name, email, provider, joined, last sign-in, games
  played (from `game_history`).
- Visitors table: IP, country, first seen, last seen, days seen, sites,
  signed-in name, device (short user agent). The current request's IP is
  marked "you".

## Where visitors came from (2026-12-14)

Each visit also sends `p_ref`: the host of `document.referrer` (no path, no
`www.`), or null for direct visits and same-site links. Most app links,
including iMessage, send no referrer, so "direct" is mostly texted links.
Only the first referrer per (ip, day, site) is kept. The admin page shows a
"Came from" table (unique IPs per source, 30 days) and a column per visitor.

To add this to an existing setup, run:

```sql
alter table site_visits add column if not exists referrer text;
```

then re-run the `log_visit` and `admin_overview` parts of the SQL below.

## SQL (run once in the Supabase SQL editor)

Replace `YOUR_EMAIL_HERE` before running. Do not commit the real email.

```sql
-- 1. Who is an admin
create table if not exists admin_emails (email text primary key);
alter table admin_emails enable row level security;
revoke all on admin_emails from anon, authenticated;
insert into admin_emails (email) values (lower('YOUR_EMAIL_HERE'))
  on conflict do nothing;

create or replace function is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from admin_emails
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function is_admin() from public;
grant execute on function is_admin() to anon, authenticated;

-- 2. Visit log
create table if not exists site_visits (
  ip text not null,
  day date not null,
  site text not null,
  country text,
  user_agent text,
  user_id uuid,
  referrer text,
  created_at timestamptz not null default now(),
  primary key (ip, day, site)
);
create index if not exists site_visits_day on site_visits (day);
alter table site_visits enable row level security;
revoke all on site_visits from anon, authenticated;

create or replace function request_ip()
returns text
language sql
stable
as $$
  select nullif(trim(coalesce(
    current_setting('request.headers', true)::json ->> 'cf-connecting-ip',
    current_setting('request.headers', true)::json ->> 'x-real-ip',
    split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1)
  )), '');
$$;

drop function if exists log_visit(text);
create or replace function log_visit(p_site text, p_ref text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ip text := request_ip();
  v_headers json := current_setting('request.headers', true)::json;
  v_day date := (now() at time zone 'America/New_York')::date;
begin
  if v_ip is null or p_site not in (
    'hub','sequence','chainlink','hunch','knot','quill','tumble',
    'sway','taper','splice','pathways','realm','tandem'
  ) then
    return;
  end if;

  insert into site_visits (ip, day, site, country, user_agent, user_id, referrer)
  values (v_ip, v_day, p_site, v_headers ->> 'cf-ipcountry',
          left(v_headers ->> 'user-agent', 300), auth.uid(),
          nullif(left(lower(trim(p_ref)), 100), ''))
  on conflict (ip, day, site) do update
    set user_id = coalesce(site_visits.user_id, excluded.user_id),
        referrer = coalesce(site_visits.referrer, excluded.referrer);

  delete from site_visits where day < v_day - 90;
end;
$$;
revoke all on function log_visit(text, text) from public;
grant execute on function log_visit(text, text) to anon, authenticated;

-- 3. Everything the admin page shows
create or replace function admin_overview()
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'America/New_York')::date;
  v_result json;
begin
  if not is_admin() then
    raise exception 'not allowed';
  end if;

  with firsts as (
    select ip, min(day) as first_day from site_visits group by ip
  ),
  days as (
    select d::date as day from generate_series(v_today - 29, v_today, interval '1 day') d
  )
  select json_build_object(
    'me', request_ip(),
    'today', v_today,
    'users', (
      select coalesce(json_agg(u order by u.created_at desc), '[]'::json) from (
        select au.id, au.email, au.created_at, au.last_sign_in_at,
               au.raw_app_meta_data ->> 'provider' as provider,
               pp.display_name,
               (select count(*) from game_history gh where gh.user_id = au.id) as games_played
        from auth.users au
        left join player_profiles pp on pp.user_id = au.id
      ) u
    ),
    'daily', (
      select json_agg(x order by x.day) from (
        select days.day,
          (select count(distinct ip) from site_visits sv where sv.day = days.day) as visitors,
          (select count(*) from firsts f where f.first_day = days.day) as new_visitors,
          (select count(*) from auth.users au
             where (au.created_at at time zone 'America/New_York')::date = days.day) as signups
        from days
      ) x
    ),
    'sources', (
      select coalesce(json_agg(r order by r.visitors desc), '[]'::json) from (
        select coalesce(referrer, 'direct') as source, count(distinct ip) as visitors
        from site_visits
        where day >= v_today - 29
        group by 1
      ) r
    ),
    'visitors', (
      select coalesce(json_agg(v order by v.last_seen desc), '[]'::json) from (
        select g.*, pp.display_name
        from (
          select sv.ip,
                 max(sv.country) as country,
                 min(sv.created_at) as first_seen,
                 max(sv.created_at) as last_seen,
                 count(distinct sv.day) as days,
                 array_agg(distinct sv.site) as sites,
                 (array_agg(sv.user_agent order by sv.created_at desc))[1] as user_agent,
                 (array_agg(sv.user_id) filter (where sv.user_id is not null))[1] as user_id,
                 (array_agg(sv.referrer order by sv.created_at) filter (where sv.referrer is not null))[1] as referrer
          from site_visits sv
          group by sv.ip
          order by max(sv.created_at) desc
          limit 500
        ) g
        left join player_profiles pp on pp.user_id = g.user_id
      ) v
    )
  ) into v_result;

  return v_result;
end;
$$;
revoke all on function admin_overview() from public;
grant execute on function admin_overview() to authenticated;
```

## Return rates (2026-12-14)

`admin_overview` also returns:
- `retention.next_day`: of IPs first seen 1 to 30 days ago (not today), how
  many visited again the next day.
- `retention.week`: of IPs first seen 7 to 37 days ago, how many came back
  within 7 days.
- `retention.returning_today`: IPs today that were seen on an earlier day.
- `reminders`: number of push subscriptions.

Shown as "x of y (z%)" so tiny samples are obvious. IP churn (phones on
cellular) makes these undercount returns.

## Real visitor counts (2026-12-15)

IP counts overstated new visitors: iCloud Private Relay can give one iPhone a
different IP per site and over time, cellular IPv6 rotates, and JS-running
crawlers log visits.

- **Device id:** `noodle-vid` cookie on `.noodlegames.co` (random UUID, 400
  day max-age; Safari caps script-set cookies at 7 days without a visit).
  Shared by the hub and all games, sent as `p_vid` to `log_visit` and stored
  in `site_visits.visitor_id`.
- **Who:** every count and the Visitors list use `coalesce(visitor_id, ip)`.
  Rows from before this keep counting by IP.
- **Bots:** `is_bot_ua(user_agent)` (bot, crawl, spider, headless, preview,
  scripting clients...) excludes rows from every count, including old rows.
  The page shows how many bot visits were filtered.
- The installed iPhone app has its own cookie jar, so it counts as its own
  device.

-- Real visitor counts (ADMIN_DESIGN.md "Real visitor counts"). Run in the
-- Supabase SQL editor AFTER 2026-12-14-retention-warnings.sql. No secrets.

alter table site_visits add column if not exists visitor_id uuid;
create index if not exists site_visits_visitor on site_visits (visitor_id);

-- Crawlers and scripts that run the page's JavaScript.
create or replace function is_bot_ua(p_ua text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_ua, '') = ''
      or p_ua ~* '(bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|python|curl|wget|go-http|node-fetch|axios|okhttp|java/|scrapy|phantom|puppeteer|playwright)';
$$;

drop function if exists log_visit(text, text);
create or replace function log_visit(p_site text, p_ref text default null, p_vid text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ip text := request_ip();
  v_headers json := current_setting('request.headers', true)::json;
  v_day date := (now() at time zone 'America/New_York')::date;
  v_vid uuid := case
    when p_vid ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then p_vid::uuid
    else null end;
begin
  if v_ip is null or p_site not in (
    'hub','sequence','chainlink','hunch','knot','quill','tumble',
    'sway','taper','splice','pathways','realm','tandem'
  ) then
    return;
  end if;

  insert into site_visits (ip, day, site, country, user_agent, user_id, referrer, visitor_id)
  values (v_ip, v_day, p_site, v_headers ->> 'cf-ipcountry',
          left(v_headers ->> 'user-agent', 300), auth.uid(),
          nullif(left(lower(trim(p_ref)), 100), ''), v_vid)
  on conflict (ip, day, site) do update
    set user_id = coalesce(site_visits.user_id, excluded.user_id),
        referrer = coalesce(site_visits.referrer, excluded.referrer),
        visitor_id = coalesce(site_visits.visitor_id, excluded.visitor_id);

  delete from site_visits where day < v_day - 90;
end;
$$;
revoke all on function log_visit(text, text, text) from public;
grant execute on function log_visit(text, text, text) to anon, authenticated;

-- Admin: counts by device (or IP for older rows), bots excluded.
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

  with visits as (
    select sv.*, coalesce(sv.visitor_id::text, sv.ip) as who
    from site_visits sv
    where not is_bot_ua(sv.user_agent)
  ),
  firsts as (
    select who, min(day) as first_day from visits group by who
  ),
  days as (
    select d::date as day from generate_series(v_today - 29, v_today, interval '1 day') d
  )
  select json_build_object(
    'me', request_ip(),
    'today', v_today,
    'counting', 'devices',
    'bots_30d', (
      select count(distinct ip) from site_visits
      where is_bot_ua(user_agent) and day >= v_today - 29
    ),
    'reminders', (select count(*) from push_subscriptions),
    'retention', json_build_object(
      'next_day', (
        select json_build_object(
          'cohort', count(*),
          'returned', count(*) filter (where exists (
            select 1 from visits v where v.who = f.who and v.day = f.first_day + 1)))
        from firsts f
        where f.first_day between v_today - 30 and v_today - 1
      ),
      'week', (
        select json_build_object(
          'cohort', count(*),
          'returned', count(*) filter (where exists (
            select 1 from visits v where v.who = f.who
              and v.day between f.first_day + 1 and f.first_day + 7)))
        from firsts f
        where f.first_day between v_today - 37 and v_today - 7
      ),
      'returning_today', (
        select count(distinct v.who) from visits v
        join firsts f on f.who = v.who
        where v.day = v_today and f.first_day < v_today
      )
    ),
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
          (select count(distinct who) from visits v where v.day = days.day) as visitors,
          (select count(*) from firsts f where f.first_day = days.day) as new_visitors,
          (select count(*) from auth.users au
             where (au.created_at at time zone 'America/New_York')::date = days.day) as signups
        from days
      ) x
    ),
    'sources', (
      select coalesce(json_agg(r order by r.visitors desc), '[]'::json) from (
        select coalesce(referrer, 'direct') as source, count(distinct who) as visitors
        from visits
        where day >= v_today - 29
        group by 1
      ) r
    ),
    'visitors', (
      select coalesce(json_agg(v order by v.last_seen desc), '[]'::json) from (
        select g.*, pp.display_name
        from (
          select v.who,
                 bool_or(v.visitor_id is not null) as is_device,
                 (array_agg(v.ip order by v.created_at desc))[1] as ip,
                 count(distinct v.ip) as ip_count,
                 max(v.country) as country,
                 min(v.created_at) as first_seen,
                 max(v.created_at) as last_seen,
                 count(distinct v.day) as days,
                 array_agg(distinct v.site) as sites,
                 (array_agg(v.user_agent order by v.created_at desc))[1] as user_agent,
                 (array_agg(v.user_id) filter (where v.user_id is not null))[1] as user_id,
                 (array_agg(v.referrer order by v.created_at) filter (where v.referrer is not null))[1] as referrer
          from visits v
          group by v.who
          order by max(v.created_at) desc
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

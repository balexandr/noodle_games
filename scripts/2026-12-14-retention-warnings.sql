-- Streak warning + admin return rates (NOTIFICATIONS_DESIGN.md section 3,
-- ADMIN_DESIGN.md "Return rates"). Run once in the Supabase SQL editor
-- after push-setup.sql. No secrets in this file.

alter table push_subscriptions add column if not exists safe_day date;
alter table push_subscriptions add column if not exists streak_day date;
alter table push_subscriptions add column if not exists games_left int;
alter table push_subscriptions add column if not exists last_warn_day date;

-- p_safe_day: today once today's games count toward the streak.
-- p_left: games still needed today. Old 3-argument calls keep working.
drop function if exists push_touch(text, date, int);
create or replace function push_touch(p_endpoint text, p_played_day date, p_streak int,
                                      p_safe_day date default null, p_left int default null)
returns void
language sql
security definer
set search_path = public
as $$
  update push_subscriptions
     set played_day = greatest(coalesce(played_day, p_played_day), p_played_day),
         streak = greatest(0, least(coalesce(p_streak, 0), 100000)),
         streak_day = (now() at time zone 'America/New_York')::date,
         safe_day = greatest(coalesce(safe_day, p_safe_day), p_safe_day),
         games_left = case when p_left is null then games_left else greatest(0, least(p_left, 50)) end
   where endpoint = p_endpoint;
$$;
revoke all on function push_touch(text, date, int, date, int) from public;
grant execute on function push_touch(text, date, int, date, int) to anon, authenticated;

-- Streak alive but not secured today, 9 PM to midnight on the player's clock.
create or replace function push_warn_due(p_secret text)
returns table (endpoint text, p256dh text, auth text, streak int, games_left int)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'America/New_York')::date;
begin
  if p_secret is distinct from (select cron_secret from push_config where id = 1) then
    raise exception 'not allowed';
  end if;
  return query
    select s.endpoint, s.p256dh, s.auth, s.streak,
           case when s.streak_day = v_today then s.games_left else null end
      from push_subscriptions s
     where extract(hour from now() at time zone s.tz)::int between 21 and 23
       and s.streak > 0
       and (s.safe_day is null or s.safe_day < v_today)
       and (s.safe_day = v_today - 1 or s.streak_day = v_today)
       and (s.last_warn_day is null or s.last_warn_day < v_today);
end;
$$;

create or replace function push_mark_warn(p_secret text, p_sent text[], p_gone text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret is distinct from (select cron_secret from push_config where id = 1) then
    raise exception 'not allowed';
  end if;
  update push_subscriptions
     set last_warn_day = (now() at time zone 'America/New_York')::date
   where endpoint = any(coalesce(p_sent, '{}'));
  delete from push_subscriptions where endpoint = any(coalesce(p_gone, '{}'));
end;
$$;

revoke all on function push_warn_due(text) from public;
revoke all on function push_mark_warn(text, text[], text[]) from public;
grant execute on function push_warn_due(text) to anon;
grant execute on function push_mark_warn(text, text[], text[]) to anon;

-- Admin: same as before plus 'retention' and 'reminders'.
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
    'reminders', (select count(*) from push_subscriptions),
    'retention', json_build_object(
      'next_day', (
        select json_build_object(
          'cohort', count(*),
          'returned', count(*) filter (where exists (
            select 1 from site_visits sv where sv.ip = f.ip and sv.day = f.first_day + 1)))
        from firsts f
        where f.first_day between v_today - 30 and v_today - 1
      ),
      'week', (
        select json_build_object(
          'cohort', count(*),
          'returned', count(*) filter (where exists (
            select 1 from site_visits sv where sv.ip = f.ip
              and sv.day between f.first_day + 1 and f.first_day + 7)))
        from firsts f
        where f.first_day between v_today - 37 and v_today - 7
      ),
      'returning_today', (
        select count(distinct sv.ip) from site_visits sv
        join firsts f on f.ip = sv.ip
        where sv.day = v_today and f.first_day < v_today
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

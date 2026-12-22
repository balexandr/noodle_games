-- 2026-12-22: Roam replaces Sway (see roam/GAME_DESIGN.md).
-- Run once in the Supabase SQL Editor. Safe to re-run.

-- 1. Leaderboard: fewest guesses (hint counts as one more), then fastest.
insert into leaderboard_games (game_id, sort_direction, tiebreak_direction, min_score, max_score)
values ('roam', 'asc', 'asc', 1, 7)
on conflict (game_id) do update
  set sort_direction = excluded.sort_direction,
      tiebreak_direction = excluded.tiebreak_direction,
      min_score = excluded.min_score,
      max_score = excluded.max_score;

-- 2. Visit logging: same function as 2026-12-15-real-visitors.sql, with
--    'roam' added to the site list ('sway' kept so old rows still make sense).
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
    'sway','roam','taper','splice','pathways','realm','tandem'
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

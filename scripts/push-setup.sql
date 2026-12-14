-- Daily reminder setup (see NOTIFICATIONS_DESIGN.md). Run once in the
-- Supabase SQL editor. Replace CRON_SECRET_HERE first; never commit the real one.

create table if not exists push_config (id int primary key default 1 check (id = 1), cron_secret text not null);
alter table push_config enable row level security;
revoke all on push_config from anon, authenticated;
insert into push_config (id, cron_secret) values (1, 'CRON_SECRET_HERE')
  on conflict (id) do update set cron_secret = excluded.cron_secret;

create table if not exists push_subscriptions (
  endpoint text primary key,
  p256dh text not null,
  auth text not null,
  hour int not null check (hour between 0 and 23),
  tz text not null,
  user_id uuid,
  played_day date,
  streak int not null default 0,
  last_sent_day date,
  created_at timestamptz not null default now()
);
alter table push_subscriptions enable row level security;
revoke all on push_subscriptions from anon, authenticated;

create or replace function push_valid_tz(p_tz text)
returns text
language plpgsql
stable
as $$
begin
  perform now() at time zone p_tz;
  return p_tz;
exception when others then
  return 'America/New_York';
end;
$$;

create or replace function push_subscribe(p_endpoint text, p_p256dh text, p_auth text, p_hour int, p_tz text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000
     or length(p_p256dh) > 200 or length(p_auth) > 100
     or p_hour not between 0 and 23 then
    raise exception 'invalid subscription';
  end if;
  insert into push_subscriptions (endpoint, p256dh, auth, hour, tz, user_id)
  values (p_endpoint, p_p256dh, p_auth, p_hour, push_valid_tz(left(p_tz, 64)), auth.uid())
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, hour = excluded.hour,
        tz = excluded.tz, user_id = coalesce(excluded.user_id, push_subscriptions.user_id);
end;
$$;

create or replace function push_unsubscribe(p_endpoint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from push_subscriptions where endpoint = p_endpoint;
$$;

create or replace function push_touch(p_endpoint text, p_played_day date, p_streak int)
returns void
language sql
security definer
set search_path = public
as $$
  update push_subscriptions
     set played_day = greatest(coalesce(played_day, p_played_day), p_played_day),
         streak = greatest(0, least(coalesce(p_streak, 0), 100000))
   where endpoint = p_endpoint;
$$;

create or replace function push_due(p_secret text)
returns table (endpoint text, p256dh text, auth text, streak int, played_day date, local_day date)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_secret is distinct from (select cron_secret from push_config where id = 1) then
    raise exception 'not allowed';
  end if;
  return query
    -- Hour is the player's own clock; "today" is the puzzle day (New York).
    select s.endpoint, s.p256dh, s.auth, s.streak, s.played_day,
           (now() at time zone 'America/New_York')::date
      from push_subscriptions s
     where extract(hour from now() at time zone s.tz)::int between s.hour and s.hour + 2
       and (s.last_sent_day is null or s.last_sent_day < (now() at time zone 'America/New_York')::date)
       and (s.played_day is null or s.played_day < (now() at time zone 'America/New_York')::date);
end;
$$;

create or replace function push_mark(p_secret text, p_sent text[], p_gone text[])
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
     set last_sent_day = (now() at time zone 'America/New_York')::date
   where endpoint = any(coalesce(p_sent, '{}'));
  delete from push_subscriptions where endpoint = any(coalesce(p_gone, '{}'));
end;
$$;

revoke all on function push_subscribe(text, text, text, int, text) from public;
revoke all on function push_unsubscribe(text) from public;
revoke all on function push_touch(text, date, int) from public;
revoke all on function push_due(text) from public;
revoke all on function push_mark(text, text[], text[]) from public;
grant execute on function push_subscribe(text, text, text, int, text) to anon, authenticated;
grant execute on function push_unsubscribe(text) to anon, authenticated;
grant execute on function push_touch(text, date, int) to anon, authenticated;
grant execute on function push_due(text) to anon;
grant execute on function push_mark(text, text[], text[]) to anon;

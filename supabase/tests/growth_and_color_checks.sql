-- Growth and color checks for the pet (run after 20261110000000_pet_companion.sql).
-- To run: open the Supabase SQL Editor, start a new query, paste this file, and click Run.
-- Covers what security_checks.sql doesn't: the baby grows up at 14 days together, and the
-- pet's color follows the user's most common genre and changes when that genre changes.
-- Everything happens in one transaction that is rolled back, so the test user disappears after.
-- If a check fails the run stops with "FAIL"; run   rollback;   before running anything else.

begin;

insert into auth.users (id, email, aud, role)
values ('cccccccc-0000-4000-8000-000000000003', 'growth-test-c@example.com', 'authenticated', 'authenticated');

-- Song details (and so genre) are only kept while Spotify is connected, so fake a connection.
insert into public.spotify_connections (user_id, spotify_user_id, access_token, expires_at)
values ('cccccccc-0000-4000-8000-000000000003', 'test-spotify-c', 'fake', now());

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"cccccccc-0000-4000-8000-000000000003","role":"authenticated"}', true);

-- 1. A new pet starts as a green egg (no genre yet), and a jazz check-in turns it purple.
do $$
declare
  r jsonb;
begin
  r := public.adopt_pet('Growy');
  if r -> 'pet' ->> 'stage' <> 'egg' or r -> 'pet' ->> 'color_key' <> 'green' then
    raise exception 'FAIL 1: a new pet should be a green egg, got %', r;
  end if;

  r := public.do_daily_check_in('{"spotify_track_id":"jazz-1","track_name":"Jazz One","genre":"jazz"}',
                                (now() at time zone 'utc')::date, 'calm');
  if r -> 'pet' ->> 'color_key' <> 'purple' then
    raise exception 'FAIL 1: a jazz song of the day should make the pet purple, got %', r;
  end if;
end $$;

-- 2. Wind the clock: 13 days together as a baby, checked in yesterday, recent songs mostly rock.
reset role;
update public.check_ins set check_in_date = (now() at time zone 'utc')::date - 5,
                            created_at = now() - interval '5 days'
where user_id = 'cccccccc-0000-4000-8000-000000000003';
insert into public.check_ins (user_id, check_in_date, spotify_track_id, track_name, genre, mood_tag, created_at)
select 'cccccccc-0000-4000-8000-000000000003', (now() at time zone 'utc')::date - d,
       'rock-' || d, 'Rock ' || d, 'rock', 'fired_up', now() - make_interval(days => d)
from generate_series(1, 4) as d;
update public.pets set growth = 13, stage = 'baby', current_streak = 13,
                       last_check_in_date = (now() at time zone 'utc')::date - 1
where user_id = 'cccccccc-0000-4000-8000-000000000003';

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"cccccccc-0000-4000-8000-000000000003","role":"authenticated"}', true);

-- 3. Today's check-in is day 14 together: the baby grows up, and rock (now the most common
--    genre in the last 14 songs of the day) turns the pet red.
do $$
declare
  r jsonb;
begin
  r := public.do_daily_check_in('{"spotify_track_id":"rock-0","track_name":"Rock Today","genre":"rock"}',
                                (now() at time zone 'utc')::date, 'joyful');
  if r -> 'pet' ->> 'stage' <> 'grown' or not (r ->> 'stage_changed')::boolean
     or (r -> 'pet' ->> 'growth')::int <> 14 then
    raise exception 'FAIL 3: the baby should grow up at 14 days together, got %', r;
  end if;
  if r -> 'pet' ->> 'color_key' <> 'red' then
    raise exception 'FAIL 3: mostly rock should make the pet red, got %', r;
  end if;
  if r -> 'pet' ->> 'mood' <> 'joyful' then
    raise exception 'FAIL 3: the pet should take the mood picked at check-in, got %', r;
  end if;
end $$;

select 'ALL GROWTH AND COLOR CHECKS PASSED' as result;

rollback;

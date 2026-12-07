# SP-27 Teracotta: SYNCD

SYNCD is a music journal with a virtual pet that lives next to Spotify. Once a day you check in: pick a song of the day from what you recently played, tag your mood, and add a short note if you want. Your pet grows from an egg to a baby to a grown-up as you keep checking in, shows the mood you picked, and wears headphones in the color of your favorite genre.

Built for CS 4850 Senior Project, Section 01, Fall 2026, Kennesaw State University. Instructor: Sharon Perry.

**Project website:** https://drain1ly.github.io/SP27-Teracotta-SYNCD/ (final report, presentation video, and project documents)

## What it does

- **Accounts:** sign up, log in, stay logged in, log out.
- **Connect Spotify:** reads only your recently played songs and top artists. SYNCD never changes anything in your Spotify account.
- **Your pet:** adopt and name an egg. It hatches after 3 check-ins and grows up after 14. Its headphones take the color of your top genre.
- **Daily check-in:** song of the day, one of five moods, and an optional note.
- **Streaks with skip days:** every 7 days in a row earns a skip day, and a single missed day uses one automatically. Missing more just starts a new streak. The pet never dies or gets sad, it only gets sleepy.
- **My Week:** the last 7 days with each day's mood, song, note and a diary line from the pet.
- **Keepsakes** at 7, 14 and 30 days together.
- **Reminders:** one friendly reminder a day on your phone, never during quiet hours.
- **Settings:** disconnect Spotify (deletes everything that came from Spotify), delete your account (deletes everything), and the privacy policy.
- **Demo mode:** the whole app works with made-up songs and no accounts, for demos.

## Run it

You need Node.js and npm.

```bash
cd syncd-app
npm install
npx expo start --web
```

Then open **http://127.0.0.1:8081** (use `127.0.0.1`, not `localhost`, because Spotify only accepts that address for logins).

On Windows PowerShell, use `npx.cmd` and `npm.cmd` if `npx` is blocked.

### Settings file

Copy `syncd-app/.env.example` to `syncd-app/.env` and fill in the values. Only public values go in this file: the Supabase project URL, the Supabase publishable key, and the Spotify Client ID. Never put a secret or service_role key in it.

### Demo mode (no accounts needed)

Set `EXPO_PUBLIC_DEMO_MODE=true` in `syncd-app/.env` and leave the two Supabase values empty. On the sign-in screen tap **Continue without account**. Songs are made up and the pet lives only until the page reloads.

### Spotify limits

The Spotify app is in development mode, so only up to 5 Spotify accounts listed in the Spotify Developer Dashboard can connect. Anyone else sees a message asking to be added. Use demo mode to try the app without being on the list.

## How it's built

| Part | Technology |
|---|---|
| App | Expo SDK 58, React Native, Expo Router, TypeScript (`syncd-app/`) |
| Database and login | Supabase (Postgres with row-level security, Supabase Auth) |
| Spotify connection | Three Supabase Edge Functions (`supabase/functions/`): `spotify-auth` finishes the login and stores the Spotify tokens encrypted, `spotify-data` fetches recent songs and top artists, `delete-account` removes a user and all their data |
| Pet rules | Database functions in `supabase/migrations/20261110000000_pet_companion.sql`, so streaks and growth can't be changed from the app |
| Artwork | Pet drawings by Donalthea Drysdale (`syncd-app/assets/companion/`) |

Spotify login uses PKCE, so there is no Spotify client secret anywhere. Spotify tokens are only stored on the server and the app cannot read them.

## Project layout

```
syncd-app/            the app (screens in app/, shared pieces in components/, data in lib/)
supabase/migrations/  database tables, security rules and pet functions, in order
supabase/functions/   the three Spotify and account edge functions
supabase/tests/       SQL test scripts (security checks, growth and color checks)
docs/                 privacy policy, terms, Spotify compliance notes, team briefs
prototype-web/        the early web prototype from the first design (reference only)
SETUP.md              full setup steps, including Supabase and Spotify
```

## Tests

`supabase/tests/security_checks.sql` (24 checks: users can't see or change each other's data, streak and skip-day rules, disconnect and delete) and `supabase/tests/growth_and_color_checks.sql` (growing up and genre colors). Paste either into the Supabase SQL Editor and run it. Both undo themselves when they finish.

## Team

| Name | Role |
|---|---|
| Maurice McKay | Team leader, backend and database |
| Sanjay Ravikumar | Project owner, app screens |
| Donalthea Drysdale | UI design and pet artwork |
| Noor Muhammad | Documentation |

SYNCD is a student project and is not affiliated with, sponsored by, or endorsed by Spotify.

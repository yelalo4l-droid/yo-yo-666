# Daily Word Categories

Mobile-first 2048 game built with Next.js, Supabase, and Vercel Cron.

## Features

- Classic 2048 rules on a 4x4 board
- Arrow keys, WASD, and mobile swipe controls
- Automatic LocalStorage save and restore
- Score, best score, highest tile, moves, duration
- Undo one move
- Dark mode with Apple / Linear / Notion-inspired polish
- Sound toggle
- Victory and Game Over modals
- Share card copy:

```text
🏆 2048

Score: {score}

Highest Tile: {highest_tile}

Moves: {moves}
```

- Leaderboards: today, week, all-time
- Daily Challenge mode using the same seed and initial board for all players

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The game works offline without Supabase, but database-backed sessions, stats, leaderboards, and daily challenge persistence require these env vars:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=
```

Enable anonymous sign-ins in Supabase Auth if you want visitors to play without a visible login screen.

## Supabase Schema and RLS

Run:

```bash
supabase db push
```

or paste `supabase/migrations/202606050001_initial_schema.sql` into the Supabase SQL editor.

Tables:

- `game_sessions`: one row per completed game
- `user_stats`: aggregated player stats
- `daily_challenge`: one challenge per date

RLS:

- Users can read/insert only their own `game_sessions`
- Users can read/insert/update only their own `user_stats`
- Everyone can read `daily_challenge`
- No public write policies exist for `daily_challenge`; the service role cron route writes it

## Vercel Cron

`vercel.json` schedules:

```json
{ "path": "/api/cron/daily-challenge", "schedule": "0 22 * * *" }
```

Vercel cron uses UTC. `0 22 * * *` runs at 06:00 Asia/Shanghai. The route writes a new `daily_challenge` row with:

- `challenge_date`
- random `seed`
- deterministic 16-cell `initial_board`

Set `CRON_SECRET` in Vercel and send `Authorization: Bearer <CRON_SECRET>` for manual cron tests.

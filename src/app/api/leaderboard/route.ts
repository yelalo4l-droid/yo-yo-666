import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type SessionRow = {
  userid: string;
  score: number;
  highest_tile: number;
  moves: number;
  duration: number;
  created_at: string;
};

function maskUser(id: string) {
  return `${id.slice(0, 4)}...${id.slice(-4)}`;
}

function mapRows(rows: SessionRow[] | null) {
  return (rows ?? []).map((row, index) => ({
    rank: index + 1,
    user: maskUser(row.userid),
    score: row.score,
    highest_tile: row.highest_tile,
    moves: row.moves,
    duration: row.duration,
    created_at: row.created_at
  }));
}

export async function GET() {
  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ today: [], week: [], allTime: [], source: "local" });
  }

  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);

  const base = "userid, score, highest_tile, moves, duration, created_at";
  const [today, week, allTime] = await Promise.all([
    supabase.from("game_sessions").select(base).gte("created_at", startOfToday.toISOString()).order("score", { ascending: false }).limit(10),
    supabase.from("game_sessions").select(base).gte("created_at", startOfWeek.toISOString()).order("score", { ascending: false }).limit(10),
    supabase.from("game_sessions").select(base).order("score", { ascending: false }).limit(10)
  ]);

  const error = today.error ?? week.error ?? allTime.error;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    today: mapRows(today.data),
    week: mapRows(week.data),
    allTime: mapRows(allTime.data)
  });
}

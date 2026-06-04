import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Payload = {
  userid?: string;
  score?: number;
  highest_tile?: number;
  moves?: number;
  duration?: number;
};

export async function POST(request: NextRequest) {
  const supabase = createServiceClient();
  if (!supabase) return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 503 });

  const payload = (await request.json()) as Payload;
  if (!payload.userid || typeof payload.score !== "number" || typeof payload.highest_tile !== "number") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const session = {
    userid: payload.userid,
    score: payload.score,
    highest_tile: payload.highest_tile,
    moves: payload.moves ?? 0,
    duration: payload.duration ?? 0
  };

  const { error: sessionError } = await supabase.from("game_sessions").insert(session);
  if (sessionError) return NextResponse.json({ error: sessionError.message }, { status: 500 });

  const { data: existing, error: statsReadError } = await supabase
    .from("user_stats")
    .select("*")
    .eq("userid", payload.userid)
    .maybeSingle();

  if (statsReadError) return NextResponse.json({ error: statsReadError.message }, { status: 500 });

  const nextStats = {
    userid: payload.userid,
    best_score: Math.max(existing?.best_score ?? 0, session.score),
    best_tile: Math.max(existing?.best_tile ?? 0, session.highest_tile),
    total_games: (existing?.total_games ?? 0) + 1,
    total_moves: (existing?.total_moves ?? 0) + session.moves,
    total_play_time: (existing?.total_play_time ?? 0) + session.duration,
    updated_at: new Date().toISOString()
  };

  const { error: statsError } = await supabase
    .from("user_stats")
    .upsert(nextStats, { onConflict: "userid" });

  if (statsError) return NextResponse.json({ error: statsError.message }, { status: 500 });
  return NextResponse.json({ ok: true, stats: nextStats });
}

import { NextResponse } from "next/server";
import { challengeDate, initialBoardFromSeed, makeSeed } from "@/lib/game/daily";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createServiceClient();
  const today = challengeDate();

  if (!supabase) {
    const seed = makeSeed(today);
    return NextResponse.json({
      challenge_date: today,
      seed,
      initial_board: initialBoardFromSeed(seed),
      source: "local"
    });
  }

  const { data, error } = await supabase
    .from("daily_challenge")
    .select("challenge_date, seed, initial_board, created_at")
    .eq("challenge_date", today)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (data) return NextResponse.json(data);

  const seed = makeSeed(today);
  const row = {
    challenge_date: today,
    seed,
    initial_board: initialBoardFromSeed(seed)
  };

  const { data: inserted, error: insertError } = await supabase
    .from("daily_challenge")
    .insert(row)
    .select("challenge_date, seed, initial_board, created_at")
    .single();

  if (insertError) return NextResponse.json({ ...row, source: "fallback" });
  return NextResponse.json(inserted);
}

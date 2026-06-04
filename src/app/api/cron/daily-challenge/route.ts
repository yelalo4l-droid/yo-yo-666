import { NextRequest, NextResponse } from "next/server";
import { challengeDate, initialBoardFromSeed, makeSeed } from "@/lib/game/daily";
import { createServiceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 500 });
  }

  const date = challengeDate();
  const seed = makeSeed(date);
  const initial_board = initialBoardFromSeed(seed);

  const { data, error } = await supabase
    .from("daily_challenge")
    .upsert({ challenge_date: date, seed, initial_board }, { onConflict: "challenge_date" })
    .select("challenge_date, seed, initial_board, created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, challenge: data });
}

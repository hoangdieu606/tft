// app/api/leaderboard/route.ts
import { NextResponse } from "next/server";
import { getDakggPage, toPlayer } from "@/lib/dakgg";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const queueId = searchParams.get("mode") === "RANKED_TFT_DOUBLE_UP" ? 1160 : 1100;
  const start = Math.max(0, parseInt(searchParams.get("start") || "0") || 0);
  const count = Math.min(parseInt(searchParams.get("count") || "10") || 10, 100);

  try {
    // Mỗi trang của nguồn có 100 người
    const data = await getDakggPage(region, queueId, Math.floor(start / 100) + 1);
    const offset = start % 100;
    const players = data.summonerRankings
      .slice(offset, offset + count)
      .map((p: any, i: number) => toPlayer(p, start + i + 1, region));
    return NextResponse.json({ players, totalEntries: data.meta.totalCount });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}

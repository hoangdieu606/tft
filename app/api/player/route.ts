import { NextResponse } from "next/server";
import {
  getTFTSummoner,
  getTFTAccount,
  getTFTRank,
  getTFTActiveGame,
  getPlayerRank,
} from "@/lib/leaderboard";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";

  try {
    const [summoner, account, rank, activeGame] = await Promise.all([
      getTFTSummoner(region, puuid),
      getTFTAccount(region, puuid),
      getTFTRank(region, puuid),
      getTFTActiveGame(region, puuid),
    ]);

    let playerRank: number | null = null;
    const tftRank = rank.find((r: any) => r.queueType === "RANKED_TFT");
    if (tftRank && ["CHALLENGER", "GRANDMASTER", "MASTER"].includes(tftRank.tier.toUpperCase())) {
      playerRank = await getPlayerRank(region, puuid, tftRank.tier.toLowerCase());
    }

    const total = (tftRank?.wins || 0) + (tftRank?.losses || 0);
    const topRate = total > 0 ? (((tftRank?.wins || 0) / total) * 100).toFixed(1) : "0.0";

    return NextResponse.json({
      summoner,
      account,
      rank,
      isLive: activeGame !== null,
      playerRank,
      stats: { total, topRate },
    });
  } catch (err: any) {
    console.error("Error in /api/player:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

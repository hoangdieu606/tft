import { NextResponse } from "next/server";
import {
  getTFTSummoner,
  getTFTAccount,
  getTFTRank,
  getTFTActiveGame,
  getPlayerRank,
  getTFTMatchHistory,
} from "@/lib/leaderboard";

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";
  const queueIdParam = searchParams.get("queueId");
const queueId = queueIdParam ? parseInt(queueIdParam) : null;

  try {
    const [summoner, account, rank, activeGame, matches] = await Promise.all([
      getTFTSummoner(region, puuid),
      getTFTAccount(region, puuid),
      getTFTRank(region, puuid),
      getTFTActiveGame(region, puuid),
      getTFTMatchHistory(region, puuid, 20, queueId),
    ]);

    const isLive = activeGame !== null;
    let playerRank: number | null = null;
    const tftRank = rank.find((r) => r.queueType === "RANKED_TFT");

    if (
      tftRank &&
      ["CHALLENGER", "GRANDMASTER", "MASTER"].includes(tftRank.tier.toUpperCase())
    ) {
      playerRank = await getPlayerRank(region, puuid, tftRank.tier.toLowerCase());
    }

    // Tính toán thống kê cho RankedPlacements và PlayerInfo
    const placements = matches
      .map((match) => {
        const playerInfo = match.info.participants.find((p: any) => p.puuid === puuid);
        return playerInfo ? playerInfo.placement : null;
      })
      .filter((p): p is number => p !== null); // Lọc bỏ null, đảm bảo chỉ còn number

    const totalMatches = placements.length;
    const top1Count = placements.filter((p: number) => p === 1).length;
    const top4Count = placements.filter((p: number) => p <= 4).length;
    const averagePlacement =
      totalMatches > 0
        ? (placements.reduce((sum: number, p: number) => sum + p, 0) / totalMatches).toFixed(2)
        : "0.00";

    // Tính toán total và topRate cho PlayerInfo
    const total = (tftRank?.wins || 0) + (tftRank?.losses || 0);
    const topRate = total > 0 ? ((tftRank?.wins || 0) / total * 100).toFixed(1) : "0.0";

    return NextResponse.json({
      summoner,
      account,
      rank,
      isLive,
      playerRank,
      matches, // Trả về matches để hiển thị từng trận trong RankedPlacements
      stats: {
        totalMatches,
        top1Count,
        top4Count,
        averagePlacement,
        queueId,
        total,
        topRate,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
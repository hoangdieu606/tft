import { NextResponse } from "next/server";
import { getTFTMatchHistory, getTFTSummoner } from "@/lib/leaderboard";
import { buildStaticData } from "@/lib/matchStatic";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";
  const queueIdParam = searchParams.get("queueId");
  const queueId = queueIdParam ? parseInt(queueIdParam) : null;
  const count = Math.min(parseInt(searchParams.get("count") || "10"), 20);

  try {
    const [matches, summoner] = await Promise.all([
      getTFTMatchHistory(region, puuid, count, queueId),
      getTFTSummoner(region, puuid),
    ]);

    const grouped: Record<string, { match: any; playerInfo: any }[]> = {};
    for (const match of matches) {
      const playerInfo = match.info.participants.find((p) => p.puuid === puuid);
      if (!playerInfo) continue;
      const date = new Date(match.info.game_datetime).toLocaleDateString("en-US");
      (grouped[date] ??= []).push({ match, playerInfo });
    }

    const matchGroups = Object.entries(grouped).map(([date, group]) => {
      const placements = group.map((item) => item.playerInfo.placement);
      return {
        date,
        matches: group,
        totalMatches: placements.length,
        top1Count: placements.filter((p) => p === 1).length,
        top4Count: placements.filter((p) => p <= 4).length,
        averagePlacement: (placements.reduce((s, p) => s + p, 0) / placements.length).toFixed(2),
        profileIconId: summoner.profileIconId,
      };
    });

    return NextResponse.json({ matchGroups, staticData: buildStaticData(matches) });
  } catch (err: any) {
    console.error("Error in /api/matches:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

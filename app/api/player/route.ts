import { NextResponse } from "next/server";
import { getDakggLeague, getDakggMatches, getDakggOverview, getDakggRank, parseSlug } from "@/lib/dakgg";
import { SEASON } from "@/lib/season";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";
  const player = parseSlug(puuid);
  if (!player) return NextResponse.json({ error: "Không tìm thấy người chơi." }, { status: 404 });

  try {
    const [league, history, overview] = await Promise.all([
      getDakggLeague(region, puuid, SEASON),
      getDakggMatches(region, puuid, SEASON, 0),
      getDakggOverview(region, puuid, SEASON).catch(() => null),
    ]);

    // Mỗi dòng: [thời gian, bậc, hạng, LP, số trận, số trận top 4]
    const [, tier, division, leaguePoints, plays = 0, tops = 0] = league.summonerLeagueLogs?.[0] ?? [];
    const rank = tier
      ? [{ queueType: "RANKED_TFT", tier, rank: division, leaguePoints, wins: tops, losses: plays - tops }]
      : [];

    // Nguồn không trả icon hồ sơ, dùng linh thú của trận gần nhất
    const me = history.matches?.[0]?.participants.find(
      (p: any) => `${p.gameName}-${p.tagLine}`.toLowerCase() === puuid.toLowerCase()
    );

    const ranked = overview?.summonerSeasonOverviews?.find((o: any) => o.queueId === 1100);
    let season = null;
    if (ranked?.plays) {
      const placed: number[] = ranked.placements; // số lần đạt hạng 1..8
      season = {
        plays: ranked.plays,
        wins: ranked.wins,
        tops: ranked.tops,
        average: (placed.reduce((s, n, i) => s + n * (i + 1), 0) / ranked.plays).toFixed(2),
      };
    }

    // [thời gian, LP], cũ trước mới sau
    const lpHistory = (league.summonerLeagueLogs ?? []).map((l: any[]) => [l[0], l[3]]).reverse();

    const playerRank = ["CHALLENGER", "GRANDMASTER", "MASTER"].includes(tier)
      ? await getDakggRank(region, puuid, leaguePoints).catch(() => null)
      : null;

    return NextResponse.json({
      season,
      lpHistory,
      cutoffs: league.summonerTierCutoffs ?? [],
      summoner: { puuid, iconUrl: me?.companionImageUrl ?? "/default-chibi.png" },
      account: { puuid, gameName: me?.gameName ?? player.gameName, tagLine: me?.tagLine ?? player.tagLine },
      rank,
      isLive: false,
      playerRank,
      stats: { total: plays, topRate: plays ? ((tops / plays) * 100).toFixed(1) : "0.0" },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 502 });
  }
}

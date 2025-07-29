// app/api/leaderboard/route.ts
import { NextResponse } from "next/server";
import { getTFTLeaderboard, PLATFORM_MAP } from "@/lib/leaderboard";

export const runtime = 'edge';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const tier = searchParams.get("tier") || "challenger";
  const mode = searchParams.get("mode") || "RANKED_TFT";
  const start = parseInt(searchParams.get("start") || "0");
  const count = parseInt(searchParams.get("count") || "10");

  try {
    const players = await getTFTLeaderboard(region, start, count, tier, mode);
    const riotApiKey = process.env.RIOT_API_KEY;
    if (!riotApiKey) {
      return NextResponse.json({ error: "API key is missing" }, { status: 500 });
    }

    const leagueUrl = `https://${PLATFORM_MAP[region.toLowerCase()]}.api.riotgames.com/tft/league/v1/${tier.toLowerCase()}`;
    const leagueResponse = await fetch(leagueUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      next: { revalidate: 240 }, 
    });
    if (!leagueResponse.ok) {
      return NextResponse.json(
        { error: `Failed to fetch league data: ${leagueResponse.statusText}` },
        { status: leagueResponse.status }
      );
    }
    const leagueData = await leagueResponse.json();
    const totalEntries = leagueData.entries.length;

    return NextResponse.json({ players, totalEntries });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
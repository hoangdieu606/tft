// app/api/leaderboard/route.ts
import { NextResponse } from "next/server";
import { getTFTLeaderboard, PLATFORM_MAP } from "@/lib/leaderboard";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const tier = searchParams.get("tier") || "challenger";
  const mode = searchParams.get("mode") || "RANKED_TFT";
  const start = parseInt(searchParams.get("start") || "0");
  const count = parseInt(searchParams.get("count") || "10");

  try {
    const riotApiKey = process.env.RIOT_API_KEY;
    if (!riotApiKey) {
      return NextResponse.json(
        { error: "API key is missing" },
        { status: 500 }
      );
    }

    // Xử lý tier cụ thể
    const players = await getTFTLeaderboard(region, start, count, tier, mode);

    let leagueUrl: string;
    let totalEntriesCount: number;

    // Sử dụng endpoint khác nhau cho các tier khác nhau
    if (["challenger", "grandmaster", "master"].includes(tier.toLowerCase())) {
      // Tier cao nhất: /tft/league/v1/{tier}
      leagueUrl = `https://${
        PLATFORM_MAP[region.toLowerCase()]
      }.api.riotgames.com/tft/league/v1/${tier.toLowerCase()}`;
    } else {
      // Tier khác: /tft/league/v1/entries/{tier}/{division}
      leagueUrl = `https://${
        PLATFORM_MAP[region.toLowerCase()]
      }.api.riotgames.com/tft/league/v1/entries/${tier.toUpperCase()}/I`;
    }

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

    // Xử lý response khác nhau cho các endpoint khác nhau
    if (["challenger", "grandmaster", "master"].includes(tier.toLowerCase())) {
      totalEntriesCount = leagueData.entries.length;
    } else {
      totalEntriesCount = leagueData.length;
    }

    const totalEntries = totalEntriesCount;

    return NextResponse.json({ players, totalEntries });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

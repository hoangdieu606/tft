import { NextResponse } from "next/server";
import { PLATFORM_MAP } from "@/lib/leaderboard";

export const runtime = 'edge';

interface CutoffData {
  challengerCutoff: number | null;
  grandmasterCutoff: number | null;
}

const spotsFilled:any = {
  vn: { challenger: 450, grandmaster: 900 },
  br: { challenger: 50, grandmaster: 100 },
  lan: { challenger: 30, grandmaster: 60 },
  euw: { challenger: 200, grandmaster: 400 },
  me: { challenger: 30, grandmaster: 60 },
  eune: { challenger: 100, grandmaster: 200 },
  jp: { challenger: 50, grandmaster: 100 },
  kr: { challenger: 300, grandmaster: 600 },
  las: { challenger: 30, grandmaster: 60 },
  na: { challenger: 250, grandmaster: 500 },
  oce: { challenger: 100, grandmaster: 200 },
  ru: { challenger: 20, grandmaster: 40 },
  sg: { challenger: 50, grandmaster: 100 },
  tr: { challenger: 50, grandmaster: 100 },
  tw: { challenger: 50, grandmaster: 100 },
};

async function fetchRankCutoffs(region: string): Promise<CutoffData> {
  const platform = PLATFORM_MAP[region.toLowerCase()];
  if (!platform) {
    throw new Error(`Invalid region: ${region}`);
  }

  const riotApiKey = process.env.RIOT_API_KEY;
  if (!riotApiKey) {
    throw new Error("API key is missing");
  }

  let challengerCutoff: number | null = null;
  let grandmasterCutoff: number | null = null;

  try {
    const challengerUrl = `https://${platform}.api.riotgames.com/tft/league/v1/challenger`;
    const challengerResponse = await fetch(challengerUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      next: { revalidate: 3600 },
    });
    if (!challengerResponse.ok) {
      throw new Error(`Failed to fetch Challenger data: ${challengerResponse.statusText}`);
    }
    const challengerData = await challengerResponse.json();
    const challengerEntries = challengerData.entries;

    const grandmasterUrl = `https://${platform}.api.riotgames.com/tft/league/v1/grandmaster`;
    const grandmasterResponse = await fetch(grandmasterUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      next: { revalidate: 3600 },
    });
    if (!grandmasterResponse.ok) {
      throw new Error(`Failed to fetch Grandmaster data: ${grandmasterResponse.statusText}`);
    }
    const grandmasterData = await grandmasterResponse.json();
    const grandmasterEntries = grandmasterData.entries;
    const challengerLimit = challengerEntries.length;

    if (challengerLimit > 0) {
      if (challengerLimit < spotsFilled[region].challenger) {
        challengerCutoff = 500;
      } else {
        const combinedChallengerEntries = [...challengerEntries, ...grandmasterEntries].sort(
          (a, b) => b.leaguePoints - a.leaguePoints
        );
        challengerCutoff =
          combinedChallengerEntries.length > challengerLimit
            ? combinedChallengerEntries[challengerLimit - 1].leaguePoints + 1
            : challengerEntries[challengerEntries.length - 1].leaguePoints + 1;
      }
    }

    const masterUrl = `https://${platform}.api.riotgames.com/tft/league/v1/master`;
    const masterResponse = await fetch(masterUrl, {
      headers: { "X-Riot-Token": riotApiKey },
      next: { revalidate: 3600 },
    });
    if (!masterResponse.ok) {
      throw new Error(`Failed to fetch Master data: ${masterResponse.statusText}`);
    }
    const masterData = await masterResponse.json();
    const masterEntries = masterData.entries;
    const grandmasterLimit = grandmasterEntries.length;

    if (grandmasterLimit > 0) {
      if (grandmasterLimit < spotsFilled[region].grandmaster) {
        grandmasterCutoff = 200;
      } else {
        const combinedGrandmasterEntries = [...grandmasterEntries, ...masterEntries].sort(
          (a, b) => b.leaguePoints - a.leaguePoints
        );
        grandmasterCutoff =
          combinedGrandmasterEntries.length > grandmasterLimit
            ? combinedGrandmasterEntries[grandmasterLimit - 1].leaguePoints + 1
            : grandmasterEntries[grandmasterEntries.length - 1].leaguePoints + 1;
      }
    }

    return { challengerCutoff, grandmasterCutoff };
  } catch (err: any) {
    console.error("Error in fetchRankCutoffs:", err);
    return { challengerCutoff: null, grandmasterCutoff: null };
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";

  try {
    const cutoffs = await fetchRankCutoffs(region);
    return NextResponse.json(cutoffs);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import { getTFTMatchHistory, getTFTSummoner } from "@/lib/leaderboard";
import keyBy from "lodash/keyBy";

export const runtime = 'edge';

async function fetchStaticData(tft_set_number?: number, currentSet?: number) {
  let championsFile = "champions";
  let traitsFile = "traits";
  let itemsFile = "items";

  if (tft_set_number !== undefined && currentSet !== undefined) {
    if (tft_set_number + 1 === currentSet) {
      championsFile = "champions-finally";
      traitsFile = "traits-finally";
      itemsFile = "items-finally";
    } else if (tft_set_number !== currentSet) {
      championsFile = "champions-revival";
      traitsFile = "traits-revival";
      itemsFile = "items-revival";
    }
  }

  try {
    const [championsResponse, traitsResponse, itemsResponse] =
      await Promise.all([
        fetch(`${process.env.WEB_URL}/data/auto/${championsFile}.json`),
        fetch(`${process.env.WEB_URL}/data/auto/${traitsFile}.json`),
        fetch(`${process.env.WEB_URL}/data/auto/${itemsFile}.json`),
      ]);

    if (!championsResponse.ok) {
      throw new Error(
        `Failed to fetch ${championsFile}.json: ${championsResponse.statusText}`
      );
    }
    if (!traitsResponse.ok) {
      throw new Error(
        `Failed to fetch ${traitsFile}.json: ${traitsResponse.statusText}`
      );
    }
    if (!itemsResponse.ok) {
      throw new Error(
        `Failed to fetch ${itemsFile}.json: ${itemsResponse.statusText}`
      );
    }

    const [dataChampions, dataTraits, dataItems] = await Promise.all([
      championsResponse.json(),
      traitsResponse.json(),
      itemsResponse.json(),
    ]);

    return {
      championsMap: keyBy(dataChampions?.data || [], "apiName"),
      traitsMap: keyBy(dataTraits?.data || [], "apiName"),
      itemsMap: keyBy(dataItems?.data || [], "apiName"),
      set: dataChampions?.set || 0,
    };
  } catch (error) {
    console.error("Error fetching static data:", error);
    return {
      championsMap: {},
      traitsMap: {},
      itemsMap: {},
      set: 0,
    };
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") || "vn";
  const puuid = searchParams.get("puuid") || "";
  const queueIdParam = searchParams.get("queueId");
  const queueId = queueIdParam ? parseInt(queueIdParam) : null;
  const count = parseInt(searchParams.get("count") || "20");

  try {
    const [matches, summoner] = await Promise.all([
      getTFTMatchHistory(region, puuid, count, queueId),
      getTFTSummoner(region, puuid),
    ]);

    if (!summoner || !summoner.profileIconId) {
      throw new Error(
        "Failed to fetch summoner data or profileIconId is missing"
      );
    }

    const defaultStaticData = await fetchStaticData(undefined, undefined);
    const currentSet = defaultStaticData.set;

    const groupedMatches = matches.reduce((acc, match) => {
      const playerInfo = match.info.participants.find((p) => p.puuid === puuid);
      if (!playerInfo) return acc;

      const date = new Date(match.info.game_datetime).toLocaleDateString(
        "en-US"
      );
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push({ match, playerInfo });
      return acc;
    }, {} as Record<string, { match: any; playerInfo: any }[]>);

    const matchGroups = await Promise.all(
      Object.entries(groupedMatches).map(async ([date, group]) => {
        const placements = group.map((item) => item.playerInfo.placement);
        const totalMatches = placements.length;
        const top1Count = placements.filter((p) => p === 1).length;
        const top4Count = placements.filter((p) => p <= 4).length;
        const averagePlacement =
          totalMatches > 0
            ? (
                placements.reduce((sum, p) => sum + p, 0) / totalMatches
              ).toFixed(2)
            : "0.00";

        const matchesWithStaticData = await Promise.all(
          group.map(async ({ match, playerInfo }) => {
            const tft_set_number = match.info.tft_set_number || 0;
            let staticData = {
              championsMap: defaultStaticData.championsMap,
              traitsMap: defaultStaticData.traitsMap,
              itemsMap: defaultStaticData.itemsMap,
            };

            if (tft_set_number !== currentSet) {
              console.log("Fetching static data for old set");
              const newStaticData = await fetchStaticData(
                tft_set_number,
                currentSet
              );
              staticData = {
                championsMap: newStaticData.championsMap,
                traitsMap: newStaticData.traitsMap,
                itemsMap: newStaticData.itemsMap,
              };
            }

            return { match, playerInfo, staticData };
          })
        );

        return {
          date,
          matches: matchesWithStaticData,
          totalMatches,
          top1Count,
          top4Count,
          averagePlacement,
          profileIconId: summoner.profileIconId,
        };
      })
    );

    return NextResponse.json({ matchGroups });
  } catch (err: any) {
    console.error("Error in /api/matches:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

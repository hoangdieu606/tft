import { NextResponse } from "next/server";
import {
    getTFTSummoner,
    getTFTAccount,
    getTFTRank,
    getTFTActiveGame,
    getPlayerRank,
    getTFTMatchHistory,
} from "@/lib/leaderboard";
import keyBy from "lodash/keyBy";

export const runtime = 'edge';

// Helper function để fetch static data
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
        return { championsMap: {}, traitsMap: {}, itemsMap: {}, set: 0 };
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const region = searchParams.get("region") || "vn";
    const puuid = searchParams.get("puuid") || "";
    const queueIdParam = searchParams.get("queueId");
    const queueId = queueIdParam ? parseInt(queueIdParam) : null;
    const count = 20;

    try {
        const [summoner, account, rank, activeGame, matches] = await Promise.all([
            getTFTSummoner(region, puuid),
            getTFTAccount(region, puuid),
            getTFTRank(region, puuid),
            getTFTActiveGame(region, puuid),
            getTFTMatchHistory(region, puuid, count, queueId),
        ]);

        // --- Xử lý dữ liệu cho PlayerProfile ---
        const isLive = activeGame !== null;
        let playerRank: number | null = null;
        const tftRank = rank.find((r: any) => r.queueType === "RANKED_TFT");

        if (
            tftRank &&
            ["CHALLENGER", "GRANDMASTER", "MASTER"].includes(tftRank.tier.toUpperCase())
        ) {
            playerRank = await getPlayerRank(region, puuid, tftRank.tier.toLowerCase());
        }

        const placements = matches
            .map((match) => {
                const playerInfo = match.info.participants.find((p: any) => p.puuid === puuid);
                return playerInfo ? playerInfo.placement : null;
            })
            .filter((p): p is number => p !== null);

        const totalMatches = placements.length;
        const top1Count = placements.filter((p) => p === 1).length;
        const top4Count = placements.filter((p) => p <= 4).length;
        const averagePlacement =
            totalMatches > 0
                ? (placements.reduce((sum, p) => sum + p, 0) / totalMatches).toFixed(2)
                : "0.00";
        const total = (tftRank?.wins || 0) + (tftRank?.losses || 0);
        const topRate = total > 0 ? (((tftRank?.wins || 0) / total) * 100).toFixed(1) : "0.0";

        // --- Xử lý dữ liệu cho MatchList ---
        const defaultStaticData = await fetchStaticData(undefined, undefined);
        const currentSet = defaultStaticData.set;

        const groupedMatches = matches.reduce((acc, match) => {
            const playerInfo = match.info.participants.find((p) => p.puuid === puuid);
            if (!playerInfo) return acc;
            const date = new Date(match.info.game_datetime).toLocaleDateString("en-US");
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push({ match, playerInfo });
            return acc;
        }, {} as Record<string, { match: any; playerInfo: any }[]>);

        const matchGroups = await Promise.all(
            Object.entries(groupedMatches).map(async ([date, group]) => {
                const dailyPlacements = group.map((item) => item.playerInfo.placement);
                const matchesWithStaticData = await Promise.all(
                    group.map(async ({ match, playerInfo }) => {
                        const tft_set_number = match.info.tft_set_number || 0;
                        let staticData = defaultStaticData;
                        if (tft_set_number !== currentSet) {
                            staticData = await fetchStaticData(tft_set_number, currentSet);
                        }
                        return { match, playerInfo, staticData };
                    })
                );

                return {
                    date,
                    matches: matchesWithStaticData,
                    totalMatches: dailyPlacements.length,
                    top1Count: dailyPlacements.filter((p) => p === 1).length,
                    top4Count: dailyPlacements.filter((p) => p <= 4).length,
                    averagePlacement: (dailyPlacements.reduce((a, b) => a + b, 0) / dailyPlacements.length).toFixed(2),
                    profileIconId: summoner.profileIconId,
                };
            })
        );

        return NextResponse.json({
            summoner,
            account,
            rank,
            isLive,
            playerRank,
            stats: {
                totalMatches,
                top1Count,
                top4Count,
                averagePlacement,
                queueId,
                total,
                topRate,
            },
            matchGroups,
            matches, // Dữ liệu thô cho RankedPlacements
        });
    } catch (err: any) {
        console.error("Error in /api/player-details:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
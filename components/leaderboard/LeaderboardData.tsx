// components/leaderboard/LeaderboardData.tsx
import { getTFTLeaderboard, PLATFORM_MAP } from "@/lib/leaderboard";

interface LeaderboardDataProps {
  region: string;
  tier: string;
  page: number;
  mode: string;
}

export default async function LeaderboardData({ region, tier, page, mode }: LeaderboardDataProps) {
  const entriesPerPage = 10;
  const start = (page - 1) * entriesPerPage;

  try {
    const players = await getTFTLeaderboard(region, start, entriesPerPage, tier, mode);
    const riotApiKey = process.env.RIOT_API_KEY;
    if (!riotApiKey) throw new Error("API key is missing");

    const leagueUrl = `https://${PLATFORM_MAP[region.toLowerCase()]}.api.riotgames.com/tft/league/v1/${tier.toLowerCase()}`;
    const leagueResponse = await fetch(leagueUrl, {
      headers: { "X-Riot-Token": riotApiKey },
    });
    if (!leagueResponse.ok) {
      throw new Error(`Failed to fetch league data: ${leagueResponse.statusText}`);
    }
    const leagueData = await leagueResponse.json();
    const totalEntries = leagueData.entries.length;

    return { players, totalEntries };
  } catch (err: any) {
    throw new Error(err.message);
  }
}
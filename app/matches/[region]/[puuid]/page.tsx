import { Suspense } from "react";
import SearchBar from "@/components/leaderboard/SearchBar";
import MatchHistoryTabs from "@/components/player/MatchHistoryTabs";
import PlayerProfile from "@/components/player/PlayerProfile";
import MatchList from "@/components/player/MatchList";
import { cache } from "react";
import type { Metadata } from "next";

export const runtime = "edge";

export const metadata: Metadata = {
  title: "Profile Player | TFT Guide",
  description: "Xem thông tin người chơi, lịch sử đấu trong TFT.",
};

interface MatchHistoryPageParams {
  params: Promise<{
    region: string;
    puuid: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

const fetchChibiData = cache(async () => {
  try {
    const response = await fetch(
      `${process.env.WEB_URL}/data/auto/tft-chibi.json`
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch tft-chibi.json: ${response.statusText}`);
    }
    const data = await response.json();
    return data as Record<string, string>;
  } catch (error) {
    console.error("Error fetching tft-chibi.json:", error);
    return {};
  }
});

export default async function MatchHistoryPage({
  params,
  searchParams,
}: MatchHistoryPageParams) {
  const { region, puuid } = await params;
  const { tab } = await searchParams;

  const queueIdMap: { [key: string]: number | null } = {
    all: null,
    ranked: 1100,
    doubleUp: 1160,
    normal: 1090,
  };
  const queueId = queueIdMap[tab || "all"];

  const chibiData = await fetchChibiData();

  return (
    <div className="container mx-auto p-4">
      <SearchBar region={region} />
      <MatchHistoryTabs region={region} puuid={puuid} />
      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-blue-500">
            <span className="animate-spin">⏳</span> Đang xử lý vui lòng đợi...
          </div>
        }
      >
        <PlayerProfile region={region} puuid={puuid} queueId={queueId} />
        <MatchList
          region={region}
          puuid={puuid}
          queueId={queueId}
          chibiData={chibiData}
        />
      </Suspense>
    </div>
  );
}

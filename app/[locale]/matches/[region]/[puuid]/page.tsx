import { Suspense } from "react";
import SearchBar from "@/components/leaderboard/SearchBar";
import MatchHistoryTabs from "@/components/player/MatchHistoryTabs";
import PlayerStats from "@/components/player/PlayerStats";
import PlayerProfile from "@/components/player/PlayerProfile";
import DynamicTitleV2 from "@/components/player/DynamicTitleV2";
import ChibiDataWrapper from "@/components/player/ChibiDataWrapper";
import { cache } from "react";
import type { Metadata } from "next";

export const runtime = "edge";

export const metadata: Metadata = {
  title: "Profile Player | TFT Guide",
  description:
    "Xem thông tin người chơi, lịch sử đấu và thống kê trong TFT.",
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
    const baseUrl = process.env.WEB_URL || process.env.VERCEL_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/data/auto/tft-chibi.json`);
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
  const { region, puuid: slug } = await params;
  const puuid = decodeURIComponent(slug); // "Tên-Tag" có thể có dấu và khoảng trắng
  const { tab } = await searchParams;

  const queueIdMap: { [key: string]: number | null } = {
    all: null,
    ranked: 1100,
    doubleUp: 1160,
    normal: 1090,
  };
  const queueId = queueIdMap[tab || "all"];

  return (
    <div className="container mx-auto p-4">
      <DynamicTitleV2 region={region} puuid={puuid} />
      <SearchBar region={region} />
      <MatchHistoryTabs region={region} puuid={puuid} />
      {/* Máy tính: cột phải là thông số; điện thoại: hồ sơ, thông số, rồi lịch sử */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr] items-start">
        <div className="min-w-0 lg:col-start-1">
          <PlayerProfile region={region} puuid={puuid} queueId={queueId} />
        </div>
        <aside className="min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          <PlayerStats region={region} puuid={puuid} />
        </aside>
        <div className="min-w-0 lg:col-start-1">
          <Suspense
            fallback={
              <div className="flex items-center gap-2 text-blue-500">
                <span className="animate-spin">⏳</span> Loading match data...
              </div>
            }
          >
            <ChibiDataWrapper
              region={region}
              puuid={puuid}
              queueId={queueId}
              chibiDataPromise={fetchChibiData()}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

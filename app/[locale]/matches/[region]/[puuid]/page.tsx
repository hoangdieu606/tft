import { Suspense } from "react";
import SearchBar from "@/components/leaderboard/SearchBar";
import MatchHistoryTabs from "@/components/player/MatchHistoryTabs";
import PlayerProfile from "@/components/player/PlayerProfile";
import DynamicTitleV2 from "@/components/player/DynamicTitleV2";
import ChibiDataWrapper from "@/components/player/ChibiDataWrapper";
import { cache } from "react";
import type { Metadata } from "next";

export const runtime = "edge";

export const metadata: Metadata = {
  robots: { index: false, follow: true },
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
      <header className="mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-teal-500/15 bg-slate-950/70 p-3">
        <MatchHistoryTabs region={region} puuid={puuid} />
        <SearchBar region={region} />
      </header>
      <div className="flex flex-col gap-4">
        <PlayerProfile region={region} puuid={puuid} queueId={queueId} />
        <Suspense fallback={<div className="h-40 rounded-2xl bg-slate-900 animate-pulse" />}>
          <ChibiDataWrapper
            region={region}
            puuid={puuid}
            queueId={queueId}
            chibiDataPromise={fetchChibiData()}
          />
        </Suspense>
      </div>
    </div>
  );
}

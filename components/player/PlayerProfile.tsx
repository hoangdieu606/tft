"use client";

import { useEffect, useState } from "react";
import PlayerInfo from "@/components/player/PlayerInfo";
import RankedPlacements from "@/components/player/RankedPlacements";

interface Match {
  info: {
    game_datetime: number;
    queueId: number;
    participants: {
      puuid: string;
      placement: number;
      traits: any[];
      units: any[];
    }[];
  };
  metadata: {
    match_id: string;
  };
}

interface PlayerData {
  summoner: any;
  account: any;
  rank: any[];
  isLive: boolean;
  playerRank: number | null;
  matches: Match[] | null;
  stats: {
    totalMatches: number;
    top1Count: number;
    top4Count: number;
    averagePlacement: string;
    queueId: number | null;
    total: number;
    topRate: string;
  } | null;
}

interface PlayerProfileProps {
  region: string;
  puuid: string;
  queueId: number | null;
}

export default function PlayerProfile({
  region,
  puuid,
  queueId,
}: PlayerProfileProps) {
  const [data, setData] = useState<PlayerData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/player?region=${region}&puuid=${puuid}&queueId=${
            queueId || ""
          }`,
          { next: { revalidate: 60 } }
        );
        if (!response.ok) {
          throw new Error(
            `Failed to fetch player data: ${response.statusText}`
          );
        }
        const result = await response.json();
        if (result.error) {
          throw new Error(result.error);
        }
        setData(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [region, puuid, queueId]);

  if (error) {
    return <div className="text-center p-10 text-red-500">Lỗi: {error}</div>;
  }

  if (isLoading || !data) {
    return (
      <div className="flex items-center gap-2 text-lime-500">
        <span className="animate-spin">⏳</span> Đây là bản thử nghiệm đang xin cấp phép API Riot nên thời gian xử lý có thể lâu hơn bình thường. Loading...
      </div>
    );
  }

  const { summoner, account, rank, isLive, playerRank, matches, stats } = data;
  const tftRank = rank.find((r: any) => r.queueType === "RANKED_TFT");

  return (
    <div className="mb-6 flex flex-col md:flex-row gap-4 justify-center items-center">
      <PlayerInfo
        account={account}
        summoner={summoner}
        tftRank={tftRank}
        isLive={isLive}
        playerRank={playerRank}
        region={region}
        stats={stats}
      />
      <RankedPlacements stats={stats} matches={matches} puuid={puuid} />
    </div>
  );
}

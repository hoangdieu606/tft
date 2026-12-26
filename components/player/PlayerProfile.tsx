"use client";

import { useEffect, useState } from "react";
import ProfileView from "@/components/player/ProfileView";
import { getMatches, getPlayer } from "@/lib/matchesClient";

interface PlayerProfileProps {
  region: string;
  puuid: string;
  queueId: number | null;
}

const MODE: Record<number, string> = { 1100: "Xếp hạng", 1160: "Đánh đôi", 1090: "Thường" };

export default function PlayerProfile({ region, puuid, queueId }: PlayerProfileProps) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [placements, setPlacements] = useState<number[] | null>(null);

  useEffect(() => {
    let active = true;
    setData(null);
    setError(null);
    getPlayer(region, puuid)
      .then((r) => active && setData(r))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [region, puuid]);

  useEffect(() => {
    let active = true;
    setPlacements(null);
    getMatches(region, puuid, queueId)
      .then((r) => {
        if (!active) return;
        const list = r.matchGroups.flatMap((g: any) => g.matches.map((m: any) => m.playerInfo.placement));
        setPlacements(list.slice(0, 20));
      })
      .catch(() => active && setPlacements([])); // lỗi đã hiện ở khung lịch sử đấu
    return () => {
      active = false;
    };
  }, [region, puuid, queueId]);

  if (error) return <div className="text-center p-10 text-red-500">Lỗi: {error}</div>;

  if (!data) {
    return (
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]" aria-busy="true" aria-label="Đang tải hồ sơ">
        <div className="h-[520px] rounded-2xl bg-slate-900 animate-pulse" />
        <div className="h-[520px] rounded-2xl bg-slate-900 animate-pulse" />
      </div>
    );
  }

  const rank = data.rank[0];
  // Mọi số liệu lấy từ cùng một nguồn để không lệch nhau
  const season =
    data.season ??
    (rank ? { plays: rank.wins + rank.losses, wins: 0, tops: rank.wins, average: null } : null);

  return (
    <ProfileView
      name={data.account.gameName}
      tagLine={data.account.tagLine}
      avatar={data.summoner.iconUrl}
      tier={rank?.tier}
      division={rank?.rank}
      lp={rank?.leaguePoints}
      playerRank={data.playerRank}
      season={season}
      lpHistory={data.lpHistory}
      cutoff={data.cutoffs.find((c: any) => c.tier === "CHALLENGER")?.leaguePoints}
      placements={placements}
      modeLabel={queueId ? MODE[queueId] : "tất cả chế độ"}
    />
  );
}

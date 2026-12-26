"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import HexagonIcons from "@/components/comps/HexagonIcons";
import MatchDetails from "@/components/player/MatchDetails";
import { getMatches } from "@/lib/matchesClient";

interface MatchListProps {
  region: string;
  puuid: string;
  queueId: number | null;
  chibiData: Record<string, string>;
}

interface MatchGroup {
  date: string;
  matches: { match: any; playerInfo: any; staticData: any }[];
  totalMatches: number;
  top1Count: number;
  top4Count: number;
  averagePlacement: string;
  iconUrl?: string;
}

const modeName: Record<number, string> = {
  1100: "Ranked",
  1160: "Double Up",
  1090: "Normal",
  1130: "Hyperroll",
  1210: "Choncc's Treasure",
  6120: "Pengu's Party",
  0: "Special",
};

export default function MatchList({
  region,
  puuid,
  queueId,
  chibiData,
}: MatchListProps) {
  const [matchGroups, setMatchGroups] = useState<MatchGroup[] | null>(null);
  const [companions, setCompanions] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const attach = (result: any): MatchGroup[] =>
    result.matchGroups.map((group: any) => ({
      ...group,
      matches: group.matches.map((m: any) => ({ ...m, staticData: result.staticData })),
    }));

  const loadMore = async () => {
    setIsLoadingMore(true);
    try {
      const result = await getMatches(region, puuid, queueId, page + 1);
      setCompanions((old) => ({ ...old, ...result.companions }));
      setMatchGroups((old) => {
        const groups = [...(old ?? [])];
        for (const next of attach(result)) {
          const i = groups.findIndex((g) => g.date === next.date);
          if (i < 0) {
            groups.push(next);
            continue;
          }
          // Cùng một ngày: gộp trận và tính lại thống kê, bỏ trận trùng
          const seen = new Set(groups[i].matches.map((m) => m.match.metadata.match_id));
          const matches = [...groups[i].matches, ...next.matches.filter((m) => !seen.has(m.match.metadata.match_id))];
          const places = matches.map((m) => m.playerInfo.placement as number);
          groups[i] = {
            ...groups[i],
            matches,
            totalMatches: places.length,
            top1Count: places.filter((p) => p === 1).length,
            top4Count: places.filter((p) => p <= 4).length,
            averagePlacement: (places.reduce((s, p) => s + p, 0) / places.length).toFixed(2),
          };
        }
        return groups;
      });
      setPage(page + 1);
      setHasMore(result.hasMore);
    } catch {
      // giữ nguyên danh sách, người dùng bấm thử lại
    } finally {
      setIsLoadingMore(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getMatches(region, puuid, queueId);
        setCompanions(result.companions ?? {});
        setMatchGroups(attach(result));
        setPage(1);
        setHasMore(result.hasMore);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [region, puuid, queueId]);

  const HistoryTitle = ({ value, text }: { value: any; text?: string }) => {
    return (
      <div className="flex gap-1 justify-center items-center bg-slate-800 rounded-lg py-1 px-2">
        <span className={clsx(text && "text-lime-500 font-black")}>{value}</span>
        <span className="text-gray-300">{text}</span>
      </div>
    );
  };

  if (error) {
    return <div className="text-center p-10 text-red-500">Lỗi: {error}</div>;
  }

  if (isLoading || !matchGroups) {
    return (
      <div className="flex items-center gap-2 text-blue-500">
        <span className="animate-spin">⏳</span> Loading match history...
      </div>
    );
  }

  if (matchGroups.length === 0) {
    return (
      <div className="text-center p-10">
        Không tìm thấy lịch sử trận đấu cho người chơi này
      </div>
    );
  }

  return (
    <div className="space-y-6">
        <div className="font-semibold text-xl">Match History</div>
      {matchGroups.map(
        ({
          date,
          matches,
          totalMatches,
          top1Count,
          top4Count,
          averagePlacement,
          iconUrl,
        }) => (
          <div key={date}>
            <div className="font-semibold mb-2 flex flex-wrap gap-2">
              <HistoryTitle value={date} />
              <HistoryTitle value={totalMatches} text="Games" />
              <HistoryTitle value={top1Count} text="Wins" />
              <HistoryTitle value={top4Count} text="Top 4" />
              <HistoryTitle value={averagePlacement} text="Avg" />
            </div>
            <div className="space-y-4">
              {matches.map(({ match, playerInfo, staticData }) => {
                const placement = playerInfo.placement;
                const mode = modeName[match.info.queueId || 0];
                const gameLength = match.info.game_length
                  ? `${(match.info.game_length / 60).toFixed(2)} m`
                  : "N/A";

                return (
                  <div key={match.metadata.match_id} className="relative">
                    <div
                      className={clsx(
                        "p-4 pt-2 bg-slate-950 text-white rounded-lg border-l-4 border-gray-400",
                        placement === 1 && "border-yellow-500",
                        placement === 2 && "border-pink-500",
                        placement === 3 && "border-sky-500",
                        placement === 4 && "border-green-500"
                      )}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-2 items-center">
                          <span className="font-bold">{mode}</span>
                          <span className="text-xs text-gray-400">
                            {gameLength}
                          </span>
                        </div>
                        <div className="flex gap-4 items-center">
                          <div className="flex flex-col md:flex-row gap-4">
                            <div
                              className={clsx(
                                "w-10 h-10 rounded-md text-gray-400 font-bold border-2 border-gray-400 hover:opacity-80 focus:outline-none text-3xl flex items-center justify-center shrink-0",
                                placement === 1 &&
                                  "border-yellow-500 text-yellow-500",
                                placement === 2 &&
                                  "border-pink-500 text-pink-500",
                                placement === 3 &&
                                  "border-sky-500 text-sky-500",
                                placement === 4 &&
                                  "border-green-500 text-green-500"
                              )}
                            >
                              {placement}
                            </div>
                            <div className="flex flex-col md:flex-row gap-1 items-center">
                              <div className="w-11 h-11 relative">
                                <Image
                                  src={iconUrl || "/default-chibi.png"}
                                  alt="avatar"
                                  width={100}
                                  height={100}
                                  className="rounded-full"
                                />
                              </div>
                              <span className="w-5 h-5 rounded-full border border-gray-400 text-sm flex items-center justify-center">
                                {playerInfo.level}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-wrap">
                            {playerInfo.units.map((obj: any, index: any) => (
                              <HexagonIcons
                                key={index}
                                apiName={obj.character_id}
                                items={obj.itemNames.filter(
                                  (item: any) => item !== "TFT_Item_EmptyBag"
                                )}
                                championsMap={staticData.championsMap}
                                traitsMap={staticData.traitsMap}
                                itemsMap={staticData.itemsMap}
                                stars={obj.tier}
                                isPlayer={true}
                                sizeHexagon="w-14 h-14"
                                isTooltip={false}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    <MatchDetails
                      match={match}
                      summoner={{ profileIconId: 0 }}
                      playerInfo={playerInfo}
                      staticData={staticData}
                      chibiData={{ ...chibiData, ...companions }}
                      region={region}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}
      {hasMore && (
        <button
          type="button"
          onClick={loadMore}
          disabled={isLoadingMore}
          className="w-full py-2 rounded-lg bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {isLoadingMore ? "Đang tải..." : "Xem thêm trận"}
        </button>
      )}
    </div>
  );
}

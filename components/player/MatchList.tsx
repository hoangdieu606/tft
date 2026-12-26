"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import HexagonIcons from "@/components/comps/HexagonIcons";
import MatchDetails from "@/components/player/MatchDetails";
import { getMatches } from "@/lib/matchesClient";
import { visibleDays, mergeEntries, type Entry } from "@/lib/matchDays";

interface MatchListProps {
  region: string;
  puuid: string;
  queueId: number | null;
  chibiData: Record<string, string>;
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
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [companions, setCompanions] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [target, setTarget] = useState(20);

  // Tải tiếp cho đến khi các ngày đang hiện đủ trận (tối đa 8 lượt mỗi lần)
  const fill = async (start: Entry[], from: number, more: boolean, goal: number) => {
    let list = start;
    let current = from;
    let next = more;
    let extra: Record<string, string> = {};
    for (let i = 0; i < 8 && !visibleDays(list, next, goal).ready; i++) {
      const result = await getMatches(region, puuid, queueId, current + 1);
      const added = result.matchGroups.flatMap((g: any) =>
        g.matches.map((m: any) => ({ ...m, staticData: result.staticData }))
      );
      list = mergeEntries(list, added);
      extra = { ...extra, ...result.companions };
      current += 1;
      next = result.hasMore;
    }
    return { list, current, next, extra };
  };

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    setTarget(20);
    fill([], 0, true, 20)
      .then((r) => {
        if (!active) return;
        setEntries(r.list);
        setPage(r.current);
        setHasMore(r.next);
        setCompanions(r.extra);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, [region, puuid, queueId]);

  const loadMore = async () => {
    const goal = visibleDays(entries ?? [], hasMore, target).count + 20;
    setIsLoadingMore(true);
    try {
      const r = await fill(entries ?? [], page, hasMore, goal);
      setEntries(r.list);
      setPage(r.current);
      setHasMore(r.next);
      setCompanions((old) => ({ ...old, ...r.extra }));
      setTarget(goal);
    } catch {
      // giữ nguyên danh sách, người dùng bấm thử lại
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (error) {
    return <div className="text-center p-10 text-red-500">Lỗi: {error}</div>;
  }

  if (isLoading || !entries) {
    return (
      <div className="flex items-center gap-2 text-blue-500">
        <span className="animate-spin">⏳</span> Loading match history...
      </div>
    );
  }

  const view = visibleDays(entries, hasMore, target);
  // Trường hợp hiếm: một ngày quá nhiều trận thì vẫn hiện phần đã tải
  const days = view.shown.length ? view.shown : view.days;
  const canLoadMore = hasMore || view.shown.length < view.days.length;

  if (days.length === 0) {
    return (
      <div className="text-center p-10">
        Không tìm thấy lịch sử trận đấu cho người chơi này
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {days.map(({ date, matches }, dayIndex) => {
          const places = matches.map((m) => m.playerInfo.placement as number);
          const iconUrl = companions[matches[0].playerInfo.companion.content_ID];
          return (
          <div key={date} className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
              {dayIndex === 0 ? (
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5M12 7v5l3 2" />
                  </svg>
                  Lịch sử trận đấu
                </h2>
              ) : (
                <span />
              )}
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                <span className="px-2.5 py-1 rounded-lg bg-[#121526] border border-[#262C47] text-slate-300">{date}</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-white">{places.length} Games</span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30">{places.filter((p) => p === 1).length} Wins</span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">{places.filter((p) => p <= 4).length} Top 4</span>
                <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-teal-400 border border-cyan-500/30">{(places.reduce((a, b) => a + b, 0) / places.length).toFixed(2)} Avg</span>
              </div>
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
          );
        })}
      {canLoadMore && (
        <button
          type="button"
          onClick={loadMore}
          disabled={isLoadingMore}
          className="w-full py-2.5 rounded-xl border border-teal-500/20 bg-slate-950/70 text-white font-semibold hover:border-teal-400 disabled:opacity-50"
        >
          {isLoadingMore ? "Đang tải..." : "Xem thêm trận"}
        </button>
      )}
    </div>
  );
}

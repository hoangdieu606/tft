"use client";

import { useEffect, useState } from "react";
import Pagination from "./Pagination";
import RankCutoff from "./RankCutoff";
import { Player } from "@/lib/leaderboard";
import { Suspense } from "react";
import PlayerRow from "./PlayerRow";

interface LeaderboardTableProps {
  region: string;
  tier: string;
  page?: number;
  mode?: string;
}

export default function LeaderboardTable({
  region,
  tier,
  page = 1,
  mode,
}: LeaderboardTableProps) {
  const [data, setData] = useState<{
    players: Player[];
    totalEntries: number;
    message?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const entriesPerPage = 10;

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true); // Bắt đầu tải dữ liệu
      setError(null);
      try {
        const response = await fetch(
          `/api/leaderboard?region=${region}&tier=${tier}&page=${page}&mode=${mode}&start=${
            (page - 1) * entriesPerPage
          }&count=${entriesPerPage}`,
          { next: { revalidate: 240 } } // Cache 4 phút
        );
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(
            `Không tải được bảng xếp hạng (mã ${response.status}). ${body?.error ?? ""}`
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
        setIsLoading(false); // Kết thúc tải dữ liệu
      }
    }
    fetchData();
  }, [region, tier, page, mode]);

  if (error) {
    return <p className="text-center mt-8 text-red-500">Lỗi: {error}</p>;
  }

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center gap-2 text-blue-500">
        <span className="animate-spin">⏳</span> Loading data...
      </div>
    );
  }

  const { players, totalEntries } = data;

  if (!players.length) {
    return (
      <div className="text-center mt-8">
        <p className="text-gray-400 mb-2">Không có dữ liệu bảng xếp hạng.</p>
        {data.message && (
          <p className="text-sm text-gray-500">{data.message}</p>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto shadow-lg rounded-lg">
      {mode === "RANKED_TFT" && (
        <div className="flex justify-center mb-4">
          <div className="text-center text-gray-300 bg-slate-950 rounded-lg px-4 pt-2">
            <p className="font-bold">
              Top {totalEntries} người chơi khu vực {region.toUpperCase()}
            </p>
            <Suspense
              fallback={
                <div className="flex items-center gap-2 text-blue-500">
                  <span className="animate-spin">⏳</span> Đang tải cutoff...
                </div>
              }
            >
              <RankCutoff region={region} />
            </Suspense>
          </div>
        </div>
      )}

      <table className="min-w-full">
        <thead className="bg-slate-950 text-white border-b border-gray-800">
          <tr>
            <th className="p-1 md:p-3 text-center">
              <span className="block md:hidden">R</span>
              <span className="hidden md:block">Rank</span>
            </th>
            <th className="p-2 md:py-3 md:px-6 text-left">Name</th>
            <th className="py-1 px-2 md:py-3 md:px-4 text-left">Tier</th>
            <th className="py-1 px-2 md:py-3 md:px-4 text-left">LP</th>
            <th className="py-1 px-2 md:py-3 md:px-4 text-center">
              <span className="block md:hidden">T4 %</span>
              <span className="hidden md:block">TOP4 %</span>
            </th>
            <th className="py-1 px-2 md:py-3 md:px-4 text-center">TOP4</th>
            <th className="py-1 px-2 md:py-3 md:px-4 text-center">Games</th>
          </tr>
        </thead>
        <tbody className="text-gray-400 bg-slate-950">
          {players.map((player, index) => (
            <PlayerRow key={index} player={player} />
          ))}
        </tbody>
      </table>
      <Pagination
        totalEntries={totalEntries}
        currentPage={page}
        entriesPerPage={entriesPerPage}
      />
    </div>
  );
}
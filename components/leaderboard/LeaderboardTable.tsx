"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import Pagination from "./Pagination";
import RankCutoff from "./RankCutoff";
import { Player } from "@/lib/leaderboard";
import { Suspense } from "react";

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
          { next: { revalidate: 60 } } // Cache 60 giây
        );
        if (!response.ok) {
          throw new Error(
            `Failed to fetch leaderboard: ${response.statusText}`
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
    return <p className="text-center mt-8">Không có dữ liệu bảng xếp hạng.</p>;
  }

  return (
    <div className="overflow-x-auto shadow-lg rounded-lg">
      {mode === "RANKED_TFT" && (
        <div className="flex justify-center mb-4">
          <div className="text-center text-gray-300 bg-slate-950 rounded-lg px-4 pt-2">
            <p className="font-bold">
              Có {totalEntries} {tier[0].toUpperCase() + tier.slice(1)} ở khu
              vực {region.toUpperCase()}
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
          {players.map((player) => (
            <PlayerRow key={player.rank} player={player} />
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

interface PlayerRowProps {
  player: Player;
}

function PlayerRow({ player }: PlayerRowProps) {
  const tier = player.tier;
  const rank = player.rank;
  return (
    <tr className="border-b border-gray-800">
      <td className="p-1 md:p-3 text-center font-bold">{rank}</td>
      <td className="p-2 md:py-3 md:px-6 font-medium flex gap-2 items-center">
        <Image
          src={player.icon}
          alt={`${player.gameName} icon`}
          width={40}
          height={40}
          className="rounded-full shadow-md"
        />
        <Link
          href={`/matches/${player.region}/${player.puuid}`}
          className={clsx(
            "px-1 text-xs md:text-base text-gray-100 hover:text-purple-600 hover:underline truncate",
            rank === 1 &&
              "bg-gradient-to-r from-orange-500 to-green-500 text-transparent bg-clip-text font-black"
          )}
        >
          {player.gameName}{" "}
          <span className="text-gray-400 text-xs">#{player.tagLine}</span>
        </Link>
        {player.live && (
          <span className="flex justify-center items-center w-12 h-5 rounded-4xl bg-gradient-to-r from-[#657FFF] to-[#906EFF] text-[10px] font-extrabold text-white">
            LIVE
          </span>
        )}
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4">
        <span className="font-semibold text-xs md:text-sm flex gap-1 md:gap-2 items-center pr-2">
          {tier === "CHALLENGER" ? (
            <Image
              src="/assets/images/challenger_solo.avif"
              alt="challenger logo"
              width={30}
              height={30}
            />
          ) : tier === "GRANDMASTER" ? (
            <Image
              src="/assets/images/grandmaster_solo.avif"
              alt="grandmaster logo"
              width={30}
              height={30}
            />
          ) : (
            <Image
              src="/assets/images/master_solo.avif"
              alt="master logo"
              width={30}
              height={30}
            />
          )}
          <span className="block md:hidden">{tier.charAt(0)}</span>
          <span className="hidden md:block">{tier}</span>
        </span>
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4 font-semibold bg-gradient-to-r from-purple-500 to-blue-500 text-transparent bg-clip-text">
        {player.lp}
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4 text-center font-medium">
        {player.top4Rate}
      </td>
      <td className="py-1 px-2 md:py-3 md:px-4 text-center">{player.top4}</td>
      <td className="py-1 px-2 md:py-3 md:px-4 text-center">{player.games}</td>
    </tr>
  );
}
